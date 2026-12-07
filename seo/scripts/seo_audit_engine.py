#!/usr/bin/env python3
"""Read-only, stdlib-only SEO audit engine for https://www.areesperfumes.in/.

Inspired by AgriciDaniel/claude-seo's fetch-once corpus and deterministic
checks, tailored specifically for Arees Perfumes / Hikma Exports and bound by
seo/rules.md (facts only, zero paid APIs, zero package installs, read-only).

Outputs under seo/reports/audits/<UTC-timestamp>/:
  - audit-data.json        Structured findings, page signals, and score breakdown
  - FULL-AUDIT-REPORT.md   Human-readable scored SEO report
  - ACTION-PLAN.md         Prioritized fix plan (prepared for owner review only)
And updates seo/reports/audits/latest-summary.json.
"""
from __future__ import annotations

import argparse
import json
import re
import ssl
import time
import urllib.error
import urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timezone
from html.parser import HTMLParser
from pathlib import Path
from typing import Any
from urllib.parse import urljoin, urlparse

ROOT = Path(__file__).resolve().parents[2]
DEFAULT_SITE = "https://www.areesperfumes.in"
APEX_SITE = "https://areesperfumes.in/"
USER_AGENT = "AreesSEOAuditEngine/1.0 (+read-only owner audit)"

KEY_PATHS = [
    "/",
    "/wholesale",
    "/hikma-exports",
    "/shop",
    "/categories",
    "/brands",
    "/retail",
    "/about",
    "/contact",
    "/attar-perfume-shop-south-india",
    "/guides",
]

AI_BOTS = [
    "GPTBot",
    "OAI-SearchBot",
    "ClaudeBot",
    "PerplexityBot",
    "Google-Extended",
    "Googlebot",
]

SECURITY_HEADERS = [
    "strict-transport-security",
    "content-security-policy",
    "x-content-type-options",
    "x-frame-options",
    "referrer-policy",
    "permissions-policy",
    "cross-origin-opener-policy",
]

DISALLOWED_LOCALITY_PATTERNS = [
    re.compile(r"\bmoore\s+st(?:reet)?\b", re.I),
    re.compile(r"\bmannadi\b", re.I),
    re.compile(r"\bgeorge\s+town\b", re.I),
]

DESIGNER_SLUG_HINTS = [
    "sauvage",
    "aventus",
    "baccarat",
    "ombre-nomade",
    "tom-ford",
    "ysl-",
    "dior",
    "chanel",
    "gucci",
    "versace",
    "creed",
    "cr7",
    "invictus",
    "one-million",
    "black-opium",
    "good-girl",
]


class PageSignalParser(HTMLParser):
    """Extract raw HTML SEO signals without executing JS."""

    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.in_title = False
        self.title_parts: list[str] = []
        self.meta_description = ""
        self.meta_robots = ""
        self.canonical = ""
        self.og_tags: dict[str, str] = {}
        self.twitter_tags: dict[str, str] = {}
        self.headings: dict[str, list[str]] = {f"h{i}": [] for i in range(1, 7)}
        self._active_heading: str | None = None
        self._heading_buf: list[str] = []
        self.in_jsonld = False
        self._jsonld_buf: list[str] = []
        self.jsonld_raw: list[str] = []
        self.images_total = 0
        self.images_missing_alt = 0
        self.links: list[str] = []
        self._skip_depth = 0
        self._text_chunks: list[str] = []

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        t = tag.lower()
        attr_map = {k.lower(): (v or "") for k, v in attrs}

        if t == "title":
            self.in_title = True
        elif t == "meta":
            name = attr_map.get("name", "").lower().strip()
            prop = attr_map.get("property", "").lower().strip()
            content = attr_map.get("content", "").strip()
            if name == "description" and not self.meta_description:
                self.meta_description = content
            elif name == "robots":
                self.meta_robots = (
                    f"{self.meta_robots}, {content}".strip(", ")
                    if self.meta_robots
                    else content
                )
            if prop.startswith("og:"):
                self.og_tags[prop] = content
            if name.startswith("twitter:"):
                self.twitter_tags[name] = content
        elif t == "link":
            rels = {r.strip().lower() for r in attr_map.get("rel", "").split()}
            if "canonical" in rels and not self.canonical:
                self.canonical = attr_map.get("href", "").strip()
        elif t in self.headings:
            self._active_heading = t
            self._heading_buf = []
        elif t == "script":
            stype = attr_map.get("type", "").lower().split(";")[0].strip()
            if stype == "application/ld+json":
                self.in_jsonld = True
                self._jsonld_buf = []
            self._skip_depth += 1
        elif t in {"style", "noscript"}:
            if t == "style":
                self._skip_depth += 1
        elif t == "img":
            self.images_total += 1
            alt = attr_map.get("alt")
            if alt is None or not alt.strip():
                self.images_missing_alt += 1
        elif t == "a":
            href = attr_map.get("href", "").strip()
            if href:
                self.links.append(href)

    def handle_endtag(self, tag: str) -> None:
        t = tag.lower()
        if t == "title":
            self.in_title = False
        elif t == self._active_heading:
            text = re.sub(r"\s+", " ", "".join(self._heading_buf)).strip()
            if text:
                self.headings[t].append(text)
            self._active_heading = None
            self._heading_buf = []
        elif t == "script":
            if self.in_jsonld:
                raw = "".join(self._jsonld_buf).strip()
                if raw:
                    self.jsonld_raw.append(raw)
                self.in_jsonld = False
                self._jsonld_buf = []
            if self._skip_depth > 0:
                self._skip_depth -= 1
        elif t == "style":
            if self._skip_depth > 0:
                self._skip_depth -= 1

    def handle_data(self, data: str) -> None:
        if self.in_title:
            self.title_parts.append(data)
        if self._active_heading:
            self._heading_buf.append(data)
        if self.in_jsonld:
            self._jsonld_buf.append(data)
        elif self._skip_depth == 0:
            cleaned = data.strip()
            if cleaned:
                self._text_chunks.append(cleaned)

    @property
    def title(self) -> str:
        return re.sub(r"\s+", " ", "".join(self.title_parts)).strip()

    @property
    def visible_text(self) -> str:
        return re.sub(r"\s+", " ", " ".join(self._text_chunks)).strip()


class NoRedirectHandler(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


def fetch_url(url: str, timeout: int = 15, follow_redirects: bool = True) -> dict[str, Any]:
    """Fetch a single URL safely and return status, headers, timing, and body."""
    headers = {
        "User-Agent": USER_AGENT,
        "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
    }
    req = urllib.request.Request(url, headers=headers)
    ctx = ssl.create_default_context()
    start = time.monotonic()

    if follow_redirects:
        opener = urllib.request.build_opener(urllib.request.HTTPSHandler(context=ctx))
    else:
        opener = urllib.request.build_opener(
            NoRedirectHandler(),
            urllib.request.HTTPSHandler(context=ctx),
        )

    try:
        with opener.open(req, timeout=timeout) as resp:
            body_bytes = resp.read(2_500_000)
            elapsed_ms = round((time.monotonic() - start) * 1000)
            hdrs = {k.lower(): v for k, v in resp.headers.items()}
            return {
                "ok": True,
                "url": url,
                "final_url": resp.geturl(),
                "status": resp.status,
                "elapsed_ms": elapsed_ms,
                "headers": hdrs,
                "content_type": hdrs.get("content-type", ""),
                "body": body_bytes.decode("utf-8", errors="replace"),
                "error": None,
            }
    except urllib.error.HTTPError as exc:
        elapsed_ms = round((time.monotonic() - start) * 1000)
        hdrs = {k.lower(): v for k, v in exc.headers.items()} if exc.headers else {}
        body = ""
        try:
            body = exc.read(500_000).decode("utf-8", errors="replace")
        except Exception:
            pass
        return {
            "ok": False,
            "url": url,
            "final_url": hdrs.get("location") or url,
            "status": exc.code,
            "elapsed_ms": elapsed_ms,
            "headers": hdrs,
            "content_type": hdrs.get("content-type", ""),
            "body": body,
            "error": f"HTTP {exc.code}",
        }
    except Exception as exc:
        elapsed_ms = round((time.monotonic() - start) * 1000)
        return {
            "ok": False,
            "url": url,
            "final_url": url,
            "status": None,
            "elapsed_ms": elapsed_ms,
            "headers": {},
            "content_type": "",
            "body": "",
            "error": str(exc),
        }


def parse_jsonld_blocks(raw_blocks: list[str]) -> dict[str, Any]:
    """Validate JSON-LD syntax and summarize schema types and product offers."""
    parsed_nodes: list[dict[str, Any]] = []
    errors: list[str] = []
    types: list[str] = []
    product_offer_issues: list[str] = []

    def collect_nodes(obj: Any) -> None:
        if isinstance(obj, list):
            for item in obj:
                collect_nodes(item)
        elif isinstance(obj, dict):
            if "@graph" in obj and isinstance(obj["@graph"], list):
                collect_nodes(obj["@graph"])
            t = obj.get("@type")
            if isinstance(t, list):
                types.extend(str(x) for x in t)
            elif isinstance(t, str):
                types.append(t)
            parsed_nodes.append(obj)

    for idx, raw in enumerate(raw_blocks):
        try:
            data = json.loads(raw)
            collect_nodes(data)
        except json.JSONDecodeError as exc:
            errors.append(f"Block #{idx + 1}: invalid JSON ({exc.msg})")

    for node in parsed_nodes:
        t = node.get("@type")
        type_list = t if isinstance(t, list) else ([t] if isinstance(t, str) else [])
        if "Product" in type_list:
            offers = node.get("offers")
            offer_list = offers if isinstance(offers, list) else ([offers] if isinstance(offers, dict) else [])
            if not offer_list:
                product_offer_issues.append("Product schema missing offers")
            for off in offer_list:
                if not isinstance(off, dict):
                    continue
                for price_key in ("price", "lowPrice", "highPrice"):
                    val = off.get(price_key)
                    if val is not None:
                        try:
                            if float(str(val)) <= 0:
                                product_offer_issues.append(f"Product offer has non-positive {price_key}={val}")
                        except ValueError:
                            product_offer_issues.append(f"Product offer has non-numeric {price_key}={val}")
                if not off.get("priceCurrency"):
                    product_offer_issues.append("Product offer missing priceCurrency")
            if "aggregateRating" in node or "review" in node:
                product_offer_issues.append(
                    "Product schema includes rating/review — verify genuine visible reviews exist"
                )

    return {
        "block_count": len(raw_blocks),
        "types": sorted(set(types)),
        "errors": errors,
        "product_offer_issues": product_offer_issues,
    }


def parse_robots(body: str) -> dict[str, Any]:
    """Parse robots.txt for sitemap lines and AI crawler rules."""
    sitemaps: list[str] = []
    agents: dict[str, list[str]] = {}
    current_agents: list[str] = []

    for raw_line in body.splitlines():
        line = raw_line.split("#", 1)[0].strip()
        if not line or ":" not in line:
            continue
        key, val = [p.strip() for p in line.split(":", 1)]
        kl = key.lower()
        if kl == "sitemap":
            sitemaps.append(val)
        elif kl == "user-agent":
            if current_agents and any(agents.get(a) for a in current_agents):
                current_agents = [val]
            else:
                current_agents.append(val)
            agents.setdefault(val, [])
        elif kl in {"allow", "disallow"} and current_agents:
            for a in current_agents:
                agents.setdefault(a, []).append(f"{kl}: {val}")

    bot_access: dict[str, str] = {}
    wildcard_rules = agents.get("*", [])
    for bot in AI_BOTS:
        specific = None
        for k, v in agents.items():
            if k.lower() == bot.lower():
                specific = v
                break
        rules = specific if specific is not None else wildcard_rules
        if any(r.lower() == "disallow: /" for r in rules):
            bot_access[bot] = "blocked"
        elif specific is not None:
            bot_access[bot] = "explicitly_configured"
        else:
            bot_access[bot] = "allowed_via_wildcard"

    return {
        "sitemaps": sitemaps,
        "agent_groups": list(agents.keys()),
        "bot_access": bot_access,
    }


def parse_sitemap(xml_body: str, canonical_host: str) -> dict[str, Any]:
    """Parse sitemap.xml URLs, categorize paths, and flag hygiene issues."""
    urls: list[dict[str, str]] = []
    parse_error = None
    try:
        root = ET.fromstring(xml_body)
        ns = ""
        if root.tag.startswith("{"):
            ns = root.tag.split("}")[0] + "}"
        for url_el in root.findall(f"{ns}url"):
            loc = (url_el.findtext(f"{ns}loc") or "").strip()
            lastmod = (url_el.findtext(f"{ns}lastmod") or "").strip()
            if loc:
                urls.append({"loc": loc, "lastmod": lastmod})
    except ET.ParseError as exc:
        parse_error = str(exc)

    locs = [u["loc"] for u in urls]
    seen: set[str] = set()
    duplicates: list[str] = []
    wrong_host: list[str] = []
    non_https: list[str] = []
    designer_review_flags: list[str] = []
    buckets: dict[str, int] = {
        "product": 0,
        "category": 0,
        "brand": 0,
        "guide": 0,
        "static": 0,
    }
    sample_by_type: dict[str, str] = {}

    for loc in locs:
        if loc in seen:
            duplicates.append(loc)
        seen.add(loc)
        p = urlparse(loc)
        if p.scheme != "https":
            non_https.append(loc)
        if p.netloc.lower() != canonical_host.lower():
            wrong_host.append(loc)
        path = p.path or "/"
        lower_path = path.lower()
        if path.startswith("/product/"):
            buckets["product"] += 1
            sample_by_type.setdefault("product", loc)
        elif path.startswith("/categories/"):
            buckets["category"] += 1
            sample_by_type.setdefault("category", loc)
        elif path.startswith("/brand/"):
            buckets["brand"] += 1
            sample_by_type.setdefault("brand", loc)
        elif path.startswith("/guides/"):
            buckets["guide"] += 1
            sample_by_type.setdefault("guide", loc)
        else:
            buckets["static"] += 1

        if any(hint in lower_path for hint in DESIGNER_SLUG_HINTS):
            designer_review_flags.append(loc)

    return {
        "parse_error": parse_error,
        "total_urls": len(urls),
        "unique_urls": len(seen),
        "duplicate_count": len(duplicates),
        "wrong_host_count": len(wrong_host),
        "non_https_count": len(non_https),
        "buckets": buckets,
        "sample_urls": sample_by_type,
        "designer_review_flag_count": len(designer_review_flags),
        "designer_review_flags_sample": designer_review_flags[:15],
        "has_lastmod_count": sum(1 for u in urls if u["lastmod"]),
    }


def analyze_page(url: str, timeout: int, delay: float) -> dict[str, Any]:
    """Fetch and audit a single URL's raw HTML signals."""
    if delay > 0:
        time.sleep(delay)
    resp = fetch_url(url, timeout=timeout, follow_redirects=True)
    parser = PageSignalParser()
    if resp["body"] and "html" in resp["content_type"].lower():
        parser.feed(resp["body"])

    jsonld = parse_jsonld_blocks(parser.jsonld_raw)
    visible = parser.visible_text
    words = len(visible.split()) if visible else 0

    meta_plus_visible = f"{parser.title} {parser.meta_description} {visible}"
    locality_hits = sorted(
        {
            m.group(0)
            for pat in DISALLOWED_LOCALITY_PATTERNS
            for m in pat.finditer(meta_plus_visible)
        }
    )

    canonical_match = False
    if parser.canonical:
        c_norm = parser.canonical.rstrip("/")
        u_norm = resp["final_url"].rstrip("/")
        canonical_match = c_norm == u_norm

    sec_present = {h: (h in resp["headers"]) for h in SECURITY_HEADERS}

    return {
        "url": url,
        "final_url": resp["final_url"],
        "status": resp["status"],
        "elapsed_ms": resp["elapsed_ms"],
        "error": resp["error"],
        "title": parser.title,
        "title_len": len(parser.title),
        "meta_description": parser.meta_description,
        "meta_description_len": len(parser.meta_description),
        "meta_robots": parser.meta_robots,
        "canonical": parser.canonical,
        "self_canonical": canonical_match,
        "h1_count": len(parser.headings["h1"]),
        "h1": parser.headings["h1"][:3],
        "heading_counts": {k: len(v) for k, v in parser.headings.items() if v},
        "raw_word_count": words,
        "images_total": parser.images_total,
        "images_missing_alt": parser.images_missing_alt,
        "link_count": len(parser.links),
        "og_count": len(parser.og_tags),
        "twitter_count": len(parser.twitter_tags),
        "jsonld": jsonld,
        "security_headers": sec_present,
        "chennai_only_locality_flags": locality_hits,
    }


def compute_scores(
    apex_check: dict[str, Any],
    robots_info: dict[str, Any],
    sitemap_info: dict[str, Any],
    soft_404_check: dict[str, Any],
    llms_check: dict[str, Any],
    pages: list[dict[str, Any]],
) -> tuple[dict[str, Any], list[dict[str, Any]]]:
    """Compute transparent, weighted 0-100 category scores and prioritized findings."""
    findings: list[dict[str, Any]] = []

    def add_finding(
        severity: str,
        category: str,
        title: str,
        evidence: str,
        recommendation: str,
        affected_urls: list[str],
    ) -> None:
        findings.append(
            {
                "severity": severity,
                "category": category,
                "title": title,
                "evidence": evidence,
                "recommendation": recommendation,
                "affected_urls": affected_urls,
            }
        )

    # 1. Technical & Crawlability (25 pts)
    tech_score = 100
    if apex_check.get("status") not in {301, 308}:
        tech_score -= 10
        add_finding(
            "HIGH",
            "Technical",
            "Apex domain redirect not permanent 301/308",
            f"GET {APEX_SITE} returned HTTP {apex_check.get('status')} -> {apex_check.get('final_url')}",
            "Ensure https://areesperfumes.in redirects permanently (301/308) to https://www.areesperfumes.in/.",
            [APEX_SITE],
        )
    if not robots_info.get("sitemaps"):
        tech_score -= 10
        add_finding(
            "HIGH",
            "Technical",
            "robots.txt missing Sitemap directive",
            "No Sitemap: line parsed in robots.txt",
            "Declare Sitemap: https://www.areesperfumes.in/sitemap.xml in robots.txt.",
            [f"{DEFAULT_SITE}/robots.txt"],
        )
    if sitemap_info.get("parse_error") or sitemap_info.get("total_urls", 0) == 0:
        tech_score -= 25
        add_finding(
            "CRITICAL",
            "Technical",
            "XML sitemap missing or invalid",
            f"parse_error={sitemap_info.get('parse_error')}, total_urls={sitemap_info.get('total_urls')}",
            "Fix /.netlify/functions/sitemap so it outputs valid XML with canonical HTTPS URLs.",
            [f"{DEFAULT_SITE}/sitemap.xml"],
        )
    if sitemap_info.get("wrong_host_count", 0) > 0 or sitemap_info.get("duplicate_count", 0) > 0:
        tech_score -= 10
        add_finding(
            "MEDIUM",
            "Technical",
            "Sitemap host or duplicate URL issues",
            f"wrong_host={sitemap_info.get('wrong_host_count')}, duplicates={sitemap_info.get('duplicate_count')}",
            "Keep only unique canonical https://www.areesperfumes.in URLs in sitemap.xml.",
            [f"{DEFAULT_SITE}/sitemap.xml"],
        )
    if soft_404_check.get("status") == 200 and "noindex" not in (soft_404_check.get("meta_robots") or "").lower():
        tech_score -= 15
        add_finding(
            "HIGH",
            "Technical",
            "Unmatched URL returns HTTP 200 without noindex (soft-404 risk)",
            f"Probe {soft_404_check.get('url')} returned HTTP 200, robots='{soft_404_check.get('meta_robots')}'",
            "Return HTTP 404 status (or at minimum meta robots noindex) for nonexistent routes/product IDs.",
            [soft_404_check.get("url", "")],
        )
    elif soft_404_check.get("status") == 200:
        tech_score -= 5
        add_finding(
            "MEDIUM",
            "Technical",
            "Unmatched URL returns HTTP 200 with noindex instead of true HTTP 404",
            f"Probe {soft_404_check.get('url')} returned HTTP 200 with robots='{soft_404_check.get('meta_robots')}'",
            "Prefer returning a true HTTP 404 status code from Netlify meta function for unmatched routes.",
            [soft_404_check.get("url", "")],
        )

    bad_status_pages = [p["url"] for p in pages if p["status"] != 200]
    if bad_status_pages:
        tech_score -= min(30, 10 * len(bad_status_pages))
        add_finding(
            "CRITICAL",
            "Technical",
            "Sampled canonical URLs returned non-200 HTTP status",
            f"{len(bad_status_pages)} sampled pages returned non-200",
            "Investigate Netlify redirects/functions for failing URLs.",
            bad_status_pages,
        )

    bad_canonical = [p["url"] for p in pages if p["status"] == 200 and not p["self_canonical"]]
    if bad_canonical:
        tech_score -= min(15, 5 * len(bad_canonical))
        add_finding(
            "MEDIUM",
            "Technical",
            "Canonical tag missing or differs from final URL",
            f"{len(bad_canonical)} pages lacked an exact self-referencing canonical",
            "Verify canonical tag alignment in storefront/netlify/functions/meta and SEO.jsx.",
            bad_canonical,
        )

    # 2. On-Page & Content (20 pts)
    content_score = 100
    missing_title = [p["url"] for p in pages if p["status"] == 200 and not p["title"]]
    missing_desc = [p["url"] for p in pages if p["status"] == 200 and not p["meta_description"]]
    missing_raw_h1 = [p["url"] for p in pages if p["status"] == 200 and p["h1_count"] == 0]
    thin_raw_body = [p["url"] for p in pages if p["status"] == 200 and p["raw_word_count"] < 50]
    dup_titles: dict[str, list[str]] = {}
    for p in pages:
        if p["status"] == 200 and p["title"]:
            dup_titles.setdefault(p["title"], []).append(p["url"])
    dup_title_groups = {t: u for t, u in dup_titles.items() if len(u) > 1}

    if missing_title:
        content_score -= 20
        add_finding("HIGH", "On-Page", "Missing <title> in raw HTML", f"{len(missing_title)} pages", "Ensure server-rendered meta function injects unique titles.", missing_title)
    if missing_desc:
        content_score -= 15
        add_finding("MEDIUM", "On-Page", "Missing meta description in raw HTML", f"{len(missing_desc)} pages", "Ensure unique factual meta descriptions for all indexable pages.", missing_desc)
    if dup_title_groups:
        content_score -= 15
        add_finding(
            "HIGH",
            "On-Page",
            "Duplicate <title> tags across sampled URLs",
            "; ".join(f"'{t}' ({len(u)} URLs)" for t, u in list(dup_title_groups.items())[:5]),
            "Give every indexable route a distinct intent-aligned title.",
            [u for grp in dup_title_groups.values() for u in grp],
        )
    if thin_raw_body:
        content_score -= min(25, 5 * len(thin_raw_body))
        add_finding(
            "HIGH",
            "On-Page / Rendering",
            "Low raw HTML body word count (client-rendered SPA shell)",
            f"{len(thin_raw_body)} of {len(pages)} sampled pages have <50 words in raw initial HTML (JS rendering required for body content)",
            "Extend server-side crawlable fallback HTML (already done for /wholesale & /hikma-exports) to homepage, categories, brands, guides, and product pages, or evaluate prerendering.",
            thin_raw_body,
        )
    elif missing_raw_h1:
        content_score -= min(15, 3 * len(missing_raw_h1))
        add_finding(
            "MEDIUM",
            "On-Page / Rendering",
            "No H1 tag present in initial raw HTML",
            f"{len(missing_raw_h1)} sampled pages had 0 raw H1 elements before JS hydration",
            "Include a matching visible H1 in server-rendered fallback HTML where practical.",
            missing_raw_h1,
        )

    # 3. Structured Data / Schema (15 pts)
    schema_score = 100
    jsonld_errors = [f"{p['url']}: {e}" for p in pages for e in p["jsonld"]["errors"]]
    no_jsonld = [p["url"] for p in pages if p["status"] == 200 and p["jsonld"]["block_count"] == 0]
    offer_issues = [f"{p['url']}: {i}" for p in pages for i in p["jsonld"]["product_offer_issues"]]
    if jsonld_errors:
        schema_score -= 30
        add_finding("CRITICAL", "Schema", "Invalid JSON-LD syntax", "; ".join(jsonld_errors[:5]), "Fix malformed JSON-LD serialization.", [p["url"] for p in pages if p["jsonld"]["errors"]])
    if no_jsonld:
        schema_score -= min(25, 5 * len(no_jsonld))
        add_finding("MEDIUM", "Schema", "Pages missing raw JSON-LD structured data", f"{len(no_jsonld)} pages had 0 JSON-LD blocks in initial HTML", "Inject verified BreadcrumbList / page-appropriate JSON-LD in server-rendered meta output.", no_jsonld)
    if offer_issues:
        schema_score -= 20
        add_finding("HIGH", "Schema / Ecommerce", "Product Offer schema issues detected", "; ".join(offer_issues[:5]), "Verify product/variant prices and currency match visible catalogue data.", [p["url"] for p in pages if p["jsonld"]["product_offer_issues"]])

    # 4. E-commerce & Guardrails (15 pts)
    ecom_score = 100
    if sitemap_info.get("designer_review_flag_count", 0) > 0:
        ecom_score -= 15
        add_finding(
            "MEDIUM",
            "E-commerce / Owner Rule",
            "Sitemap contains designer-named product URLs (flagged for owner review)",
            f"{sitemap_info['designer_review_flag_count']} URLs matched third-party designer slug hints (rule 4 / owner rule: do not expand; flag for review)",
            "Review flagged URLs with owner before any URL/redirect change; never expand designer/dupe targeting.",
            sitemap_info.get("designer_review_flags_sample", [])[:10],
        )
    prod_pages = [p for p in pages if "/product/" in p["url"]]
    if prod_pages and not any("Product" in p["jsonld"]["types"] for p in prod_pages):
        ecom_score -= 20
        add_finding(
            "HIGH",
            "E-commerce",
            "Sampled product page lacked Product JSON-LD in initial HTML",
            f"Checked {[p['url'] for p in prod_pages]}",
            "Confirm Netlify meta function emits Product JSON-LD with verified variant/aggregate offers.",
            [p["url"] for p in prod_pages],
        )

    # 5. Transport & Security (10 pts)
    perf_score = 100
    home = next((p for p in pages if p["url"].rstrip("/") == DEFAULT_SITE.rstrip("/")), None)
    if home:
        missing_sec = [k for k, v in home["security_headers"].items() if not v]
        if missing_sec:
            perf_score -= min(25, 5 * len(missing_sec))
            add_finding(
                "LOW",
                "Security / Transport",
                "Some recommended security headers absent on homepage",
                f"Missing: {', '.join(missing_sec)}",
                "Verify [[headers]] in storefront/netlify.toml applies to Netlify Function responses too.",
                [home["url"]],
            )
        slow_pages = [p["url"] for p in pages if (p["elapsed_ms"] or 0) > 1500]
        if slow_pages:
            perf_score -= min(20, 5 * len(slow_pages))
            add_finding(
                "MEDIUM",
                "Performance (Lab TTFB)",
                "Slow server response time (>1500ms) on sampled pages",
                ", ".join(f"{p['url']} ({p['elapsed_ms']}ms)" for p in pages if (p["elapsed_ms"] or 0) > 1500),
                "Inspect Netlify function cold-start / API fetch latency in meta function; verify field CWV in Search Console/CrUX.",
                slow_pages,
            )

    # 6. GEO / AEO Readiness (10 pts)
    geo_score = 100
    blocked_ai = [b for b, st in robots_info.get("bot_access", {}).items() if st == "blocked"]
    if blocked_ai:
        geo_score -= 10
        add_finding(
            "INFO",
            "GEO / AI Access",
            "Some AI/search bots blocked in robots.txt",
            f"Blocked: {', '.join(blocked_ai)}",
            "Confirm whether blocking these bots is intentional owner policy.",
            [f"{DEFAULT_SITE}/robots.txt"],
        )
    if thin_raw_body:
        geo_score -= 20
        add_finding(
            "MEDIUM",
            "GEO / AEO",
            "Non-JS AI crawlers receive thin raw HTML body on client-rendered pages",
            f"{len(thin_raw_body)} sampled pages had <50 raw HTML words",
            "Provide concise, factual, answer-first server-rendered content on priority B2B/product/guide URLs (no hype or hidden text).",
            thin_raw_body[:8],
        )
    if llms_check.get("status") != 200:
        add_finding(
            "INFO",
            "GEO (Optional)",
            "No /llms.txt present (informational only — not a Google ranking factor)",
            f"GET {DEFAULT_SITE}/llms.txt returned HTTP {llms_check.get('status')}",
            "Optional only; Google Search Central states standard SEO fundamentals and crawlable factual content take precedence.",
            [f"{DEFAULT_SITE}/llms.txt"],
        )

    # 7. Local & Entity Guardrails (5 pts)
    local_score = 100
    locality_flagged_pages = [p for p in pages if p["chennai_only_locality_flags"]]
    if locality_flagged_pages:
        local_score -= 25
        add_finding(
            "HIGH",
            "Local / Owner Rule",
            "Public HTML/meta contains sub-locality wording ('Moore Street' / 'Mannadi' / 'George Town')",
            "; ".join(
                f"{p['url']}: {', '.join(p['chennai_only_locality_flags'])}"
                for p in locality_flagged_pages[:5]
            ),
            "Per seo/rules.md, public-facing SEO copy must refer to Chennai only (prepare fix for owner approval; do not alter structured PostalAddress without owner decision).",
            [p["url"] for p in locality_flagged_pages],
        )
    if home and "LocalBusiness" not in home["jsonld"]["types"] and "Organization" not in home["jsonld"]["types"]:
        local_score -= 25
        add_finding(
            "MEDIUM",
            "Local / Entity",
            "Homepage missing Organization/LocalBusiness JSON-LD in raw HTML",
            f"Found JSON-LD types: {home['jsonld']['types']}",
            "Ensure homepage emits verified Organization, WebSite, and LocalBusiness schema.",
            [home["url"]],
        )

    scores = {
        "technical": max(0, tech_score),
        "on_page_content": max(0, content_score),
        "schema": max(0, schema_score),
        "ecommerce": max(0, ecom_score),
        "transport_performance": max(0, perf_score),
        "geo_aeo": max(0, geo_score),
        "local_entity": max(0, local_score),
    }
    weights = {
        "technical": 0.25,
        "on_page_content": 0.20,
        "schema": 0.15,
        "ecommerce": 0.15,
        "transport_performance": 0.10,
        "geo_aeo": 0.10,
        "local_entity": 0.05,
    }
    overall = round(sum(scores[k] * weights[k] for k in weights), 1)
    severity_order = {"CRITICAL": 0, "HIGH": 1, "MEDIUM": 2, "LOW": 3, "INFO": 4}
    findings.sort(key=lambda f: severity_order.get(f["severity"], 9))

    return {"overall": overall, "weights": weights, "categories": scores}, findings


def render_reports(data: dict[str, Any]) -> tuple[str, str]:
    """Render FULL-AUDIT-REPORT.md and ACTION-PLAN.md from structured audit data."""
    sc = data["scores"]
    sm = data["sitemap"]
    findings = data["findings"]

    lines = [
        f"# Arees Perfumes Full Technical & SEO Audit — {data['audit_date']}",
        "",
        f"- **Site:** `{data['site']}`",
        f"- **Audit Timestamp (UTC):** `{data['generated_at_utc']}`",
        f"- **Method:** Read-only raw HTML fetch, robots.txt/sitemap.xml inspection, header & JSON-LD validation (no JS execution; field CWV requires Search Console/CrUX).",
        f"- **Overall Raw-HTML Health Score:** **{sc['overall']} / 100**",
        "",
        "## Category Score Breakdown",
        "",
        "| Category | Weight | Score |",
        "|---|---:|---:|",
    ]
    for cat, val in sc["categories"].items():
        w = int(sc["weights"][cat] * 100)
        lines.append(f"| `{cat}` | {w}% | {val}/100 |")

    lines.extend(
        [
            "",
            "## Infrastructure & Sitemap Summary",
            "",
            f"- **Apex redirect (`{APEX_SITE}`):** HTTP `{data['apex_redirect']['status']}` → `{data['apex_redirect']['final_url']}`",
            f"- **Soft-404 probe (`{data['soft_404_probe']['url']}`):** HTTP `{data['soft_404_probe']['status']}`, robots=`{data['soft_404_probe']['meta_robots'] or 'NONE'}`",
            f"- **robots.txt sitemaps:** {', '.join(data['robots']['sitemaps']) or 'NONE'}",
            f"- **AI/Search bot access (`robots.txt`):** "
            + ", ".join(f"{b}={s}" for b, s in data["robots"]["bot_access"].items()),
            f"- **Sitemap URLs:** `{sm['total_urls']}` total (`{sm['unique_urls']}` unique) — "
            f"products: `{sm['buckets']['product']}`, categories: `{sm['buckets']['category']}`, "
            f"brands: `{sm['buckets']['brand']}`, guides: `{sm['buckets']['guide']}`, static: `{sm['buckets']['static']}`",
            f"- **Designer-named URLs flagged for owner review:** `{sm['designer_review_flag_count']}` (per `seo/rules.md` — never expand)",
            "",
            "## Sampled Pages Matrix (Raw HTML)",
            "",
            "| URL | HTTP | TTFB (ms) | Title Len | Desc Len | Self-Canon | Raw H1 | Raw Words | JSON-LD Types | Locality Flags |",
            "|---|---:|---:|---:|---:|:---:|---:|---:|---|---|",
        ]
    )
    for p in data["pages"]:
        rel = p["url"].replace(data["site"], "") or "/"
        jtypes = ", ".join(p["jsonld"]["types"]) or "NONE"
        lflags = ", ".join(p["chennai_only_locality_flags"]) or "OK"
        lines.append(
            f"| `{rel}` | {p['status']} | {p['elapsed_ms']} | {p['title_len']} | {p['meta_description_len']} | "
            f"{'YES' if p['self_canonical'] else 'NO'} | {p['h1_count']} | {p['raw_word_count']} | {jtypes} | {lflags} |"
        )

    lines.extend(["", "## Prioritized Findings", ""])
    if not findings:
        lines.append("No issues detected in the deterministic raw-HTML audit.")
    else:
        for idx, f in enumerate(findings, 1):
            lines.extend(
                [
                    f"### {idx}. [{f['severity']}] {f['title']} ({f['category']})",
                    f"- **Evidence:** {f['evidence']}",
                    f"- **Recommendation:** {f['recommendation']}",
                    f"- **Affected URLs:** {', '.join(f'`{u}`' for u in f['affected_urls'][:8])}",
                    "",
                ]
            )

    lines.extend(
        [
            "---",
            "*Read-only audit report. No website code, sitemap, GBP, or deployment was modified. All code/live changes require explicit owner approval per `seo/rules.md`.*",
        ]
    )

    # Action Plan
    plan_lines = [
        f"# Arees Perfumes SEO Action Plan — {data['audit_date']}",
        "",
        "Status: **PROPOSED — NOT APPLIED** (owner approval required before any `storefront/**` edit, commit, push, or deploy).",
        "",
        "## Immediate / Critical & High Priority",
        "",
    ]
    high_items = [f for f in findings if f["severity"] in {"CRITICAL", "HIGH"}]
    med_items = [f for f in findings if f["severity"] == "MEDIUM"]
    low_items = [f for f in findings if f["severity"] in {"LOW", "INFO"}]

    for heading, group in [
        ("## Immediate (Critical / High)", high_items),
        ("## Near-Term (Medium)", med_items),
        ("## Monitoring & Informational (Low / Info)", low_items),
    ]:
        plan_lines.append(heading)
        plan_lines.append("")
        if not group:
            plan_lines.append("- None in this tier.")
        else:
            for item in group:
                plan_lines.append(f"- **[{item['severity']}] {item['title']}** — {item['recommendation']} *(Evidence: {item['evidence']})*")
        plan_lines.append("")

    return "\n".join(lines), "\n".join(plan_lines)


def main() -> int:
    ap = argparse.ArgumentParser(description="Read-only SEO audit engine for areesperfumes.in")
    ap.add_argument("--site", default=DEFAULT_SITE, help="Canonical origin URL")
    ap.add_argument("--timeout", type=int, default=15)
    ap.add_argument("--delay", type=float, default=0.3)
    ap.add_argument("--out-dir", default="", help="Optional explicit output directory")
    ap.add_argument("--json-stdout", action="store_true", help="Print compact summary JSON to stdout")
    args = ap.parse_args()

    site = args.site.rstrip("/")
    parsed_site = urlparse(site)
    now = datetime.now(timezone.utc)
    stamp = now.strftime("%Y%m%dT%H%M%SZ")
    out_dir = Path(args.out_dir) if args.out_dir else (ROOT / "seo" / "reports" / "audits" / f"audit-{stamp}")
    out_dir.mkdir(parents=True, exist_ok=True)

    # 1. Apex redirect, robots.txt, sitemap.xml, llms.txt, soft-404 probe
    apex_resp = fetch_url(APEX_SITE, timeout=args.timeout, follow_redirects=False)
    robots_resp = fetch_url(f"{site}/robots.txt", timeout=args.timeout, follow_redirects=True)
    robots_info = parse_robots(robots_resp["body"]) if robots_resp["status"] == 200 else {"sitemaps": [], "agent_groups": [], "bot_access": {}}
    sitemap_resp = fetch_url(f"{site}/sitemap.xml", timeout=args.timeout, follow_redirects=True)
    sitemap_info = (
        parse_sitemap(sitemap_resp["body"], parsed_site.netloc)
        if sitemap_resp["status"] == 200
        else {"parse_error": f"HTTP {sitemap_resp['status']}", "total_urls": 0, "unique_urls": 0, "duplicate_count": 0, "wrong_host_count": 0, "non_https_count": 0, "buckets": {"product": 0, "category": 0, "brand": 0, "guide": 0, "static": 0}, "sample_urls": {}, "designer_review_flag_count": 0, "designer_review_flags_sample": [], "has_lastmod_count": 0}
    )
    llms_resp = fetch_url(f"{site}/llms.txt", timeout=args.timeout, follow_redirects=True)
    soft_404_url = f"{site}/nonexistent-seo-audit-check-404"
    soft_404_page = analyze_page(soft_404_url, timeout=args.timeout, delay=args.delay)

    # 2. Sampled key URLs + representative dynamic product/category/brand/guide URLs from sitemap
    urls_to_check = [urljoin(site + "/", p.lstrip("/")) if p != "/" else site + "/" for p in KEY_PATHS]
    for kind in ("product", "category", "brand", "guide"):
        sample_url = sitemap_info.get("sample_urls", {}).get(kind)
        if sample_url and sample_url not in urls_to_check:
            urls_to_check.append(sample_url)

    pages = [analyze_page(u, timeout=args.timeout, delay=args.delay) for u in urls_to_check]

    scores, findings = compute_scores(
        apex_check={"status": apex_resp["status"], "final_url": apex_resp["final_url"]},
        robots_info=robots_info,
        sitemap_info=sitemap_info,
        soft_404_check=soft_404_page,
        llms_check={"status": llms_resp["status"]},
        pages=pages,
    )

    audit_data = {
        "site": site,
        "audit_date": now.strftime("%Y-%m-%d"),
        "generated_at_utc": now.isoformat(),
        "scores": scores,
        "apex_redirect": {
            "url": APEX_SITE,
            "status": apex_resp["status"],
            "final_url": apex_resp["final_url"],
        },
        "robots": {
            "status": robots_resp["status"],
            **robots_info,
        },
        "sitemap": {
            "status": sitemap_resp["status"],
            **sitemap_info,
        },
        "llms_txt": {"status": llms_resp["status"]},
        "soft_404_probe": {
            "url": soft_404_page["url"],
            "status": soft_404_page["status"],
            "meta_robots": soft_404_page["meta_robots"],
            "title": soft_404_page["title"],
        },
        "pages": pages,
        "findings": findings,
    }

    full_md, plan_md = render_reports(audit_data)

    (out_dir / "audit-data.json").write_text(json.dumps(audit_data, indent=2, ensure_ascii=False), encoding="utf-8")
    (out_dir / "FULL-AUDIT-REPORT.md").write_text(full_md, encoding="utf-8")
    (out_dir / "ACTION-PLAN.md").write_text(plan_md, encoding="utf-8")

    latest_summary = {
        "generated_at_utc": audit_data["generated_at_utc"],
        "audit_dir": str(out_dir.relative_to(ROOT)).replace("\\", "/"),
        "overall_score": scores["overall"],
        "category_scores": scores["categories"],
        "sitemap_total_urls": sitemap_info["total_urls"],
        "pages_checked": len(pages),
        "finding_counts": {
            sev: sum(1 for f in findings if f["severity"] == sev)
            for sev in ("CRITICAL", "HIGH", "MEDIUM", "LOW", "INFO")
        },
    }
    latest_path = ROOT / "seo" / "reports" / "audits" / "latest-summary.json"
    latest_path.write_text(json.dumps(latest_summary, indent=2), encoding="utf-8")

    if args.json_stdout:
        print(json.dumps(latest_summary, indent=2))
    else:
        print(f"Audit complete: {latest_summary['audit_dir']}")
        print(f"Overall Raw-HTML SEO Score: {scores['overall']}/100")
        print(f"Sitemap URLs: {sitemap_info['total_urls']} | Pages audited: {len(pages)}")
        print(f"Findings: {latest_summary['finding_counts']}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
