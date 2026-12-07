#!/usr/bin/env python3
"""Read-only, stdlib-only SEO crawler (no pip install, no paid API).

Adapted from the approach in arees-seo-crawler.zip; uses only the Python
standard library so it stays inside the owner's zero-spend limit.

Discovers URLs from robots.txt + sitemap.xml, crawls same-host HTML pages
with a polite delay, extracts SEO metadata, and writes JSON/CSV/Markdown.
It never logs in, submits forms, modifies a website, or deploys anything.
"""
from __future__ import annotations

import argparse
import csv
import json
import re
import time
import xml.etree.ElementTree as ET
from collections import Counter, deque
from datetime import datetime, timezone
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urljoin, urlparse, urlunparse, urldefrag
from urllib.request import Request, urlopen
from urllib.robotparser import RobotFileParser
from urllib.error import HTTPError, URLError

DEFAULT_SITE = "https://www.areesperfumes.in/"
USER_AGENT = "AreesSEOResearchBot/1.0 (+read-only SEO audit; contact: website owner)"


def normalize(url: str, base: str | None = None) -> str | None:
    if not url:
        return None
    absolute = urljoin(base or DEFAULT_SITE, url.strip())
    absolute, _ = urldefrag(absolute)
    p = urlparse(absolute)
    if p.scheme.lower() not in {"http", "https"} or not p.netloc:
        return None
    if p.query:  # skip tracking/query variants
        return None
    path = re.sub(r"/{2,}", "/", p.path or "/")
    return urlunparse((p.scheme.lower(), p.netloc.lower(), path, "", "", ""))


def fetch(url: str, timeout: int):
    try:
        req = Request(url, headers={"User-Agent": USER_AGENT, "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8"})
        with urlopen(req, timeout=timeout) as r:
            return r.status, r.geturl(), (r.headers.get_content_type() or ""), r.read()
    except HTTPError as exc:
        return exc.code, url, "", b""
    except (URLError, OSError, ValueError):
        return None, url, "", b""


def robots_for(site: str, timeout: int) -> RobotFileParser:
    rp = RobotFileParser()
    status, _, _, data = fetch(urljoin(site, "/robots.txt"), timeout)
    if status == 200:
        rp.parse(data.decode("utf-8", "ignore").splitlines())
    else:
        rp.parse([])
    return rp


def sitemap_urls(site: str, timeout: int) -> set[str]:
    found: set[str] = set()
    seen: set[str] = set()

    def walk(url: str, depth: int) -> None:
        if url in seen or depth > 2:
            return
        seen.add(url)
        status, _, _, data = fetch(url, timeout)
        if status != 200:
            return
        try:
            root = ET.fromstring(data)
        except ET.ParseError:
            return
        name = root.tag.split("}")[-1].lower()
        locs = [el.text.strip() for el in root.iter()
                if el.tag.split("}")[-1].lower() == "loc" and el.text]
        if name == "sitemapindex":
            for loc in locs:
                walk(loc, depth + 1)
        else:
            for loc in locs:
                normalized = normalize(loc)
                if normalized:
                    found.add(normalized)

    walk(urljoin(site, "/sitemap.xml"), 0)
    return found


class PageParser(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.title = None
        self.description = None
        self.canonical = None
        self.robots = None
        self.lang = None
        self.h1: list[str] = []
        self.h2: list[str] = []
        self.images: list[dict] = []
        self.links: list[str] = []
        self.jsonld: list[str] = []
        self._in_title = False
        self._heading = None
        self._in_ld = False
        self._ld: list[str] = []

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "html":
            self.lang = a.get("lang", "")
        elif tag == "title":
            self._in_title = True
            self.title = ""
        elif tag in ("h1", "h2"):
            self._heading = tag
        elif tag == "meta":
            name = (a.get("name") or "").lower()
            if name == "description":
                self.description = a.get("content", "")
            elif name == "robots":
                self.robots = a.get("content", "")
        elif tag == "link" and "canonical" in (a.get("rel") or "").lower():
            self.canonical = a.get("href", "")
        elif tag == "img":
            self.images.append({"src": a.get("src", ""), "alt": a.get("alt")})
        elif tag == "a" and a.get("href"):
            self.links.append(a["href"])
        elif tag == "script" and (a.get("type") or "").lower() == "application/ld+json":
            self._in_ld = True
            self._ld = []

    def handle_data(self, data):
        if self._in_title:
            self.title = (self.title or "") + data
        if self._heading == "h1":
            self.h1.append(data.strip())
        if self._heading == "h2":
            self.h2.append(data.strip())
        if self._in_ld:
            self._ld.append(data)

    def handle_endtag(self, tag):
        if tag == "title":
            self._in_title = False
        if tag in ("h1", "h2"):
            self._heading = None
        if tag == "script" and self._in_ld:
            self._in_ld = False
            raw = "".join(self._ld).strip()
            if raw:
                self.jsonld.append(raw[:4000])


def write_csv(path: Path, rows: list[dict], fields: list[str]) -> None:
    with path.open("w", newline="", encoding="utf-8") as fh:
        writer = csv.DictWriter(fh, fieldnames=fields, extrasaction="ignore")
        writer.writeheader()
        for row in rows:
            writer.writerow({k: row.get(k, "") for k in fields})


def main() -> None:
    ap = argparse.ArgumentParser(description="Read-only SEO crawler (stdlib only)")
    ap.add_argument("--site", default=DEFAULT_SITE)
    ap.add_argument("--max-pages", type=int, default=30)
    ap.add_argument("--delay", type=float, default=1.0)
    ap.add_argument("--timeout", type=int, default=15)
    ap.add_argument("--out", default=None)
    args = ap.parse_args()

    site = args.site.rstrip("/") + "/"
    host = (urlparse(site).hostname or "").lower()
    robots = robots_for(site, args.timeout)
    seeds = sitemap_urls(site, args.timeout)
    queue = deque(sorted(seeds)) if seeds else deque([normalize(site)])
    seen: set[str] = set()
    pages: list[dict] = []
    links: list[dict] = []
    issues: list[dict] = []
    blocked: list[dict] = []
    issue_no = 0

    def add_issue(url: str, kind: str, severity: str, evidence: str) -> None:
        nonlocal issue_no
        issue_no += 1
        issues.append({"id": f"CRAWL-{issue_no:03d}", "url": url, "type": kind,
                       "severity": severity, "evidence": evidence})

    while queue and len(pages) < args.max_pages:
        url = queue.popleft()
        if url in seen:
            continue
        seen.add(url)
        if not robots.can_fetch(USER_AGENT, url):
            blocked.append({"url": url, "reason": "robots.txt disallow"})
            continue
        status, final, ctype, data = fetch(url, args.timeout)
        if status is None:
            blocked.append({"url": url, "reason": "request failed"})
            continue
        if status >= 400:
            pages.append({"url": url, "status": status, "title": "", "description": "",
                          "canonical": "", "robots": "", "h1": "", "h2_count": 0,
                          "images": 0, "images_missing_alt": 0, "jsonld_scripts": 0,
                          "word_count": 0, "source": "crawl"})
            add_issue(url, "http_error", "HIGH", f"HTTP {status}")
            continue
        if "html" not in ctype:
            continue

        parser = PageParser()
        parser.feed(data.decode("utf-8", "ignore"))
        h1 = [x for x in parser.h1 if x]
        h2 = [x for x in parser.h2 if x]
        missing_alt = sum(1 for img in parser.images if img.get("alt") is None or not str(img.get("alt", "")).strip())
        text = re.sub(r"<[^>]+>", " ", data.decode("utf-8", "ignore"))
        words = len(text.split())
        pages.append({"url": url, "status": status, "title": (parser.title or "").strip(),
                      "description": (parser.description or "").strip(),
                      "canonical": (parser.canonical or "").strip(),
                      "robots": (parser.robots or "").strip(), "h1": " | ".join(h1),
                      "h2_count": len(h2), "images": len(parser.images),
                      "images_missing_alt": missing_alt, "jsonld_scripts": len(parser.jsonld),
                      "word_count": words, "source": "crawl"})

        if not (parser.title or "").strip():
            add_issue(url, "missing_title", "HIGH", "no <title> in raw HTML")
        if not (parser.description or "").strip():
            add_issue(url, "missing_description", "MEDIUM", "no meta description in raw HTML")
        if not (parser.canonical or "").strip():
            add_issue(url, "missing_canonical", "MEDIUM", "no rel=canonical in raw HTML")
        if "noindex" in (parser.robots or "").lower():
            add_issue(url, "noindex", "CRITICAL", f"meta robots: {parser.robots}")
        if len(h1) == 0:
            add_issue(url, "missing_h1", "MEDIUM", "no H1 found")
        elif len(h1) > 1:
            add_issue(url, "multiple_h1", "LOW", f"{len(h1)} H1 elements")
        if missing_alt:
            add_issue(url, "image_alt", "MEDIUM", f"{missing_alt} of {len(parser.images)} images missing alt")

        for href in parser.links:
            target = normalize(href, final)
            if target and (urlparse(target).hostname or "").lower() == host:
                links.append({"source": url, "target": target})
                if target not in seen:
                    queue.append(target)
        time.sleep(args.delay)

    titles = Counter(p["title"].strip().lower() for p in pages if p["title"].strip())
    descriptions = Counter(p["description"].strip().lower() for p in pages if p["description"].strip())
    for p in pages:
        if p["title"] and titles[p["title"].strip().lower()] > 1:
            add_issue(p["url"], "duplicate_title", "MEDIUM", "title used on multiple crawled pages")
        if p["description"] and descriptions[p["description"].strip().lower()] > 1:
            add_issue(p["url"], "duplicate_description", "LOW", "description used on multiple crawled pages")

    timestamp = datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%SZ")
    out = Path(args.out) if args.out else Path("seo/data/crawls") / f"crawl-{timestamp}"
    out.mkdir(parents=True, exist_ok=True)

    (out / "crawl.json").write_text(json.dumps({
        "site": site, "crawled_at": timestamp, "max_pages": args.max_pages,
        "sitemap_urls": len(seeds), "pages": pages, "links": links,
        "issues": issues, "blocked": blocked,
        "limitation": "Static HTML only; JavaScript-rendered content not evaluated.",
    }, indent=2, ensure_ascii=False), encoding="utf-8")
    write_csv(out / "pages.csv", pages, ["url", "status", "title", "description", "canonical",
                                         "robots", "h1", "h2_count", "images", "images_missing_alt",
                                         "jsonld_scripts", "word_count", "source"])
    write_csv(out / "links.csv", links, ["source", "target"])
    write_csv(out / "issues.csv", issues, ["id", "url", "type", "severity", "evidence"])
    write_csv(out / "blocked.csv", blocked, ["url", "reason"])

    summary = [
        "# SEO crawl summary", "",
        f"- Site: {site}",
        f"- Crawled at: {timestamp} (UTC)",
        f"- Sitemap URLs discovered: {len(seeds)}",
        f"- Pages crawled: {len(pages)}",
        f"- Internal links extracted: {len(links)}",
        f"- Issues recorded: {len(issues)}",
        f"- Blocked/skipped: {len(blocked)}",
        "", "## Limitation", "",
        "Static HTML only; JavaScript-rendered content is not evaluated. A crawler warning is not proof of a Google ranking problem.",
    ]
    (out / "summary.md").write_text("\n".join(summary) + "\n", encoding="utf-8")
    print(f"crawl complete: {len(pages)} pages, {len(issues)} issues -> {out}")


if __name__ == "__main__":
    main()
