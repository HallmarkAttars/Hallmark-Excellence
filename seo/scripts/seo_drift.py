#!/usr/bin/env python3
"""Read-only SEO drift monitor for https://www.areesperfumes.in/.

Modeled on AgriciDaniel/claude-seo's seo-drift workflow (baseline / compare /
history), using Python stdlib only (zero pip installs, zero paid APIs).

Commands:
  python seo/scripts/seo_drift.py baseline   Capture baseline snapshot
  python seo/scripts/seo_drift.py compare    Compare live site vs baseline
  python seo/scripts/seo_drift.py history    Show recorded drift history
"""
from __future__ import annotations

import argparse
import json
import sys
from datetime import datetime, timezone
from pathlib import Path
from typing import Any
from urllib.parse import urljoin, urlparse

SCRIPT_DIR = Path(__file__).resolve().parent
sys.path.insert(0, str(SCRIPT_DIR))
import seo_audit_engine as engine  # noqa: E402

ROOT = SCRIPT_DIR.parents[1]
DRIFT_DATA_DIR = ROOT / "seo" / "data" / "drift"
DRIFT_REPORT_DIR = ROOT / "seo" / "reports" / "drift"
BASELINE_PATH = DRIFT_DATA_DIR / "baseline.json"
HISTORY_PATH = DRIFT_DATA_DIR / "history.jsonl"


def capture_snapshot(site: str, timeout: int, delay: float) -> dict[str, Any]:
    site = site.rstrip("/")
    parsed = urlparse(site)
    now = datetime.now(timezone.utc)

    robots_resp = engine.fetch_url(f"{site}/robots.txt", timeout=timeout)
    robots_info = engine.parse_robots(robots_resp["body"]) if robots_resp["status"] == 200 else {}
    sitemap_resp = engine.fetch_url(f"{site}/sitemap.xml", timeout=timeout)
    sitemap_info = (
        engine.parse_sitemap(sitemap_resp["body"], parsed.netloc)
        if sitemap_resp["status"] == 200
        else {"total_urls": 0, "unique_urls": 0, "buckets": {}, "sample_urls": {}}
    )

    urls = [urljoin(site + "/", p.lstrip("/")) if p != "/" else site + "/" for p in engine.KEY_PATHS]
    for kind in ("product", "category", "brand", "guide"):
        u = sitemap_info.get("sample_urls", {}).get(kind)
        if u and u not in urls:
            urls.append(u)

    pages: dict[str, dict[str, Any]] = {}
    for u in urls:
        p = engine.analyze_page(u, timeout=timeout, delay=delay)
        pages[u] = {
            "status": p["status"],
            "final_url": p["final_url"],
            "title": p["title"],
            "meta_description": p["meta_description"],
            "meta_robots": p["meta_robots"],
            "canonical": p["canonical"],
            "self_canonical": p["self_canonical"],
            "h1": p["h1"],
            "jsonld_types": p["jsonld"]["types"],
            "jsonld_errors": p["jsonld"]["errors"],
            "chennai_only_locality_flags": p["chennai_only_locality_flags"],
        }

    return {
        "site": site,
        "captured_at_utc": now.isoformat(),
        "date": now.strftime("%Y-%m-%d"),
        "robots_status": robots_resp["status"],
        "robots_bot_access": robots_info.get("bot_access", {}),
        "sitemap_status": sitemap_resp["status"],
        "sitemap_total_urls": sitemap_info.get("total_urls", 0),
        "sitemap_buckets": sitemap_info.get("buckets", {}),
        "pages": pages,
    }


def compare_snapshots(base: dict[str, Any], curr: dict[str, Any]) -> list[dict[str, Any]]:
    changes: list[dict[str, Any]] = []

    def add(severity: str, target: str, field: str, before: Any, after: Any) -> None:
        changes.append(
            {
                "severity": severity,
                "target": target,
                "field": field,
                "before": before,
                "after": after,
            }
        )

    # Sitemap count drift
    b_sm = base.get("sitemap_total_urls", 0)
    c_sm = curr.get("sitemap_total_urls", 0)
    if b_sm != c_sm:
        pct = abs(c_sm - b_sm) / max(1, b_sm)
        sev = "CRITICAL" if c_sm == 0 or pct >= 0.20 else ("WARNING" if pct >= 0.05 else "INFO")
        add(sev, "/sitemap.xml", "total_urls", b_sm, c_sm)

    # Robots bot access drift
    if base.get("robots_bot_access") != curr.get("robots_bot_access"):
        add("WARNING", "/robots.txt", "bot_access", base.get("robots_bot_access"), curr.get("robots_bot_access"))

    # Page-level drift for shared URLs
    base_pages = base.get("pages", {})
    curr_pages = curr.get("pages", {})
    for url, b in base_pages.items():
        if url not in curr_pages:
            continue
        c = curr_pages[url]
        if b.get("status") != c.get("status"):
            sev = "CRITICAL" if c.get("status") != 200 else "INFO"
            add(sev, url, "status", b.get("status"), c.get("status"))
        if b.get("meta_robots") != c.get("meta_robots"):
            sev = "CRITICAL" if "noindex" in (c.get("meta_robots") or "").lower() else "WARNING"
            add(sev, url, "meta_robots", b.get("meta_robots"), c.get("meta_robots"))
        if b.get("canonical") != c.get("canonical"):
            add("CRITICAL", url, "canonical", b.get("canonical"), c.get("canonical"))
        if b.get("title") != c.get("title"):
            add("WARNING", url, "title", b.get("title"), c.get("title"))
        if b.get("meta_description") != c.get("meta_description"):
            add("INFO", url, "meta_description", b.get("meta_description"), c.get("meta_description"))
        if b.get("h1") != c.get("h1"):
            add("WARNING", url, "h1", b.get("h1"), c.get("h1"))
        if b.get("jsonld_types") != c.get("jsonld_types"):
            dropped = set(b.get("jsonld_types", [])) - set(c.get("jsonld_types", []))
            sev = "CRITICAL" if dropped else "INFO"
            add(sev, url, "jsonld_types", b.get("jsonld_types"), c.get("jsonld_types"))
        if c.get("jsonld_errors"):
            add("CRITICAL", url, "jsonld_errors", b.get("jsonld_errors"), c.get("jsonld_errors"))
        new_loc = set(c.get("chennai_only_locality_flags", [])) - set(b.get("chennai_only_locality_flags", []))
        if new_loc:
            add("WARNING", url, "chennai_only_locality_flags", b.get("chennai_only_locality_flags"), c.get("chennai_only_locality_flags"))

    sev_rank = {"CRITICAL": 0, "WARNING": 1, "INFO": 2}
    changes.sort(key=lambda x: sev_rank.get(x["severity"], 9))
    return changes


def cmd_baseline(args: argparse.Namespace) -> int:
    DRIFT_DATA_DIR.mkdir(parents=True, exist_ok=True)
    snap = capture_snapshot(args.site, args.timeout, args.delay)
    BASELINE_PATH.write_text(json.dumps(snap, indent=2, ensure_ascii=False), encoding="utf-8")
    entry = {
        "event": "baseline",
        "captured_at_utc": snap["captured_at_utc"],
        "sitemap_total_urls": snap["sitemap_total_urls"],
        "pages_tracked": len(snap["pages"]),
        "changes": {"CRITICAL": 0, "WARNING": 0, "INFO": 0},
    }
    with HISTORY_PATH.open("a", encoding="utf-8") as fh:
        fh.write(json.dumps(entry) + "\n")
    print(f"Drift baseline saved: {BASELINE_PATH.relative_to(ROOT)} ({len(snap['pages'])} pages, sitemap={snap['sitemap_total_urls']})")
    return 0


def cmd_compare(args: argparse.Namespace) -> int:
    if not BASELINE_PATH.exists():
        print("No baseline found. Run: python seo/scripts/seo_drift.py baseline", file=sys.stderr)
        return 2
    base = json.loads(BASELINE_PATH.read_text(encoding="utf-8"))
    curr = capture_snapshot(args.site, args.timeout, args.delay)
    changes = compare_snapshots(base, curr)

    counts = {s: sum(1 for c in changes if c["severity"] == s) for s in ("CRITICAL", "WARNING", "INFO")}
    DRIFT_REPORT_DIR.mkdir(parents=True, exist_ok=True)
    report_path = DRIFT_REPORT_DIR / f"drift-{curr['date']}.md"

    lines = [
        f"# SEO Drift Comparison — {curr['date']}",
        "",
        f"- **Baseline captured:** `{base['captured_at_utc']}`",
        f"- **Current snapshot:** `{curr['captured_at_utc']}`",
        f"- **Sitemap URLs:** `{base.get('sitemap_total_urls')}` → `{curr.get('sitemap_total_urls')}`",
        f"- **Summary:** CRITICAL=`{counts['CRITICAL']}`, WARNING=`{counts['WARNING']}`, INFO=`{counts['INFO']}`",
        "",
    ]
    if not changes:
        lines.append("No SEO drift detected against the baseline.")
    else:
        lines.extend(
            [
                "| Severity | Target | Field | Before | After |",
                "|---|---|---|---|---|",
            ]
        )
        for c in changes:
            lines.append(
                f"| `{c['severity']}` | `{c['target']}` | `{c['field']}` | `{c['before']}` | `{c['after']}` |"
            )

    report_path.write_text("\n".join(lines) + "\n", encoding="utf-8")

    entry = {
        "event": "compare",
        "captured_at_utc": curr["captured_at_utc"],
        "sitemap_total_urls": curr["sitemap_total_urls"],
        "pages_tracked": len(curr["pages"]),
        "changes": counts,
        "report": str(report_path.relative_to(ROOT)).replace("\\", "/"),
    }
    DRIFT_DATA_DIR.mkdir(parents=True, exist_ok=True)
    with HISTORY_PATH.open("a", encoding="utf-8") as fh:
        fh.write(json.dumps(entry) + "\n")

    print(f"Drift compare complete: {report_path.relative_to(ROOT)}")
    print(f"Changes: {counts}")
    return 0


def cmd_history(_args: argparse.Namespace) -> int:
    if not HISTORY_PATH.exists():
        print("No drift history recorded yet.")
        return 0
    lines = [ln for ln in HISTORY_PATH.read_text(encoding="utf-8").splitlines() if ln.strip()]
    for ln in lines[-20:]:
        rec = json.loads(ln)
        print(
            f"{rec['captured_at_utc']} | {rec['event']:8s} | sitemap={rec['sitemap_total_urls']} | "
            f"pages={rec['pages_tracked']} | changes={rec['changes']}"
        )
    return 0


def main() -> int:
    ap = argparse.ArgumentParser(description="SEO drift monitor for areesperfumes.in")
    ap.add_argument("action", choices=["baseline", "compare", "history"])
    ap.add_argument("--site", default=engine.DEFAULT_SITE)
    ap.add_argument("--timeout", type=int, default=15)
    ap.add_argument("--delay", type=float, default=0.3)
    args = ap.parse_args()

    if args.action == "baseline":
        return cmd_baseline(args)
    if args.action == "compare":
        return cmd_compare(args)
    return cmd_history(args)


if __name__ == "__main__":
    raise SystemExit(main())
