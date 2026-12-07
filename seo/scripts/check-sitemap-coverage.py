#!/usr/bin/env python3
"""Read-only: compare crawl link targets with the live sitemap. No writes, no submission."""
import csv
import re
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SITEMAP = "https://www.areesperfumes.in/sitemap.xml"
LINKS = ROOT / "seo/data/crawls/crawl-20261204T164419Z/links.csv"

req = urllib.request.Request(SITEMAP, headers={"User-Agent": "AreesSEOResearchBot/1.0 (read-only audit)"})
with urllib.request.urlopen(req, timeout=20) as response:
    xml = response.read().decode("utf-8", "ignore")

sitemap_urls = set(m.group(1) for m in re.finditer(r"<loc>([^<]+)</loc>", xml))
with LINKS.open(encoding="utf-8") as fh:
    targets = set(row["target"].strip() for row in csv.DictReader(fh) if row.get("target"))

missing = sorted(t for t in targets if t not in sitemap_urls)
present = sorted(t for t in targets if t in sitemap_urls)
print(f"sitemap_urls={len(sitemap_urls)}")
print(f"crawl_unique_targets={len(targets)}")
print(f"targets_in_sitemap={len(present)}")
print(f"targets_not_in_sitemap={len(missing)}")
print("--- missing ---")
for url in missing[:40]:
    print(url)
