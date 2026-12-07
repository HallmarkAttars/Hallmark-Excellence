# Arees Perfumes Full Technical & SEO Audit — 2026-12-06

- **Site:** `https://www.areesperfumes.in`
- **Audit Timestamp (UTC):** `2026-12-06T17:30:14.084434+00:00`
- **Method:** Read-only raw HTML fetch, robots.txt/sitemap.xml inspection, header & JSON-LD validation (no JS execution; field CWV requires Search Console/CrUX).
- **Overall Raw-HTML Health Score:** **96.0 / 100**

## Category Score Breakdown

| Category | Weight | Score |
|---|---:|---:|
| `technical` | 25% | 100/100 |
| `on_page_content` | 20% | 100/100 |
| `schema` | 15% | 100/100 |
| `ecommerce` | 15% | 85/100 |
| `transport_performance` | 10% | 95/100 |
| `geo_aeo` | 10% | 100/100 |
| `local_entity` | 5% | 75/100 |

## Infrastructure & Sitemap Summary

- **Apex redirect (`https://areesperfumes.in/`):** HTTP `308` → `https://www.areesperfumes.in/`
- **Soft-404 probe (`https://www.areesperfumes.in/nonexistent-seo-audit-check-404`):** HTTP `404`, robots=`noindex,follow`
- **robots.txt sitemaps:** https://www.areesperfumes.in/sitemap.xml
- **AI/Search bot access (`robots.txt`):** GPTBot=explicitly_configured, OAI-SearchBot=explicitly_configured, ClaudeBot=explicitly_configured, PerplexityBot=explicitly_configured, Google-Extended=explicitly_configured, Googlebot=explicitly_configured
- **Sitemap URLs:** `439` total (`439` unique) — products: `404`, categories: `7`, brands: `4`, guides: `13`, static: `11`
- **Designer-named URLs flagged for owner review:** `23` (per `seo/rules.md` — never expand)

## Sampled Pages Matrix (Raw HTML)

| URL | HTTP | TTFB (ms) | Title Len | Desc Len | Self-Canon | Raw H1 | Raw Words | JSON-LD Types | Locality Flags |
|---|---:|---:|---:|---:|:---:|---:|---:|---|---|
| `/` | 200 | 768 | 61 | 163 | YES | 1 | 387 | FAQPage, LocalBusiness, Organization, WebSite | George Town, Mannadi, Moore St |
| `/wholesale` | 200 | 454 | 52 | 156 | YES | 1 | 1647 | BreadcrumbList, FAQPage, Service | George Town, Mannadi, Moore St |
| `/hikma-exports` | 200 | 336 | 60 | 150 | YES | 1 | 1452 | BreadcrumbList, FAQPage, Organization | George Town, Mannadi, Moore St |
| `/shop` | 200 | 352 | 52 | 149 | YES | 1 | 95 | BreadcrumbList | OK |
| `/categories` | 200 | 669 | 41 | 150 | YES | 1 | 117 | BreadcrumbList | OK |
| `/brands` | 200 | 411 | 37 | 123 | YES | 1 | 96 | BreadcrumbList | OK |
| `/retail` | 200 | 411 | 63 | 169 | YES | 1 | 94 | BreadcrumbList | OK |
| `/about` | 200 | 358 | 44 | 151 | YES | 1 | 416 | BreadcrumbList, FAQPage | George Town, Mannadi, Moore Street |
| `/contact` | 200 | 294 | 32 | 123 | YES | 1 | 70 | BreadcrumbList | George Town, Mannadi, Moore St |
| `/attar-perfume-shop-south-india` | 200 | 443 | 61 | 159 | YES | 1 | 524 | BreadcrumbList, FAQPage, LocalBusiness | George Town, Mannadi, Moore St, Moore Street |
| `/guides` | 200 | 365 | 54 | 154 | YES | 1 | 512 | BreadcrumbList | OK |
| `/product/sumaiya` | 200 | 1931 | 53 | 144 | YES | 1 | 119 | BreadcrumbList, Product | Mannadi |
| `/categories/roll-on-attars` | 200 | 1184 | 69 | 151 | YES | 1 | 236 | BreadcrumbList, CollectionPage | OK |
| `/brand/arees` | 200 | 1373 | 43 | 152 | YES | 1 | 130 | BreadcrumbList, CollectionPage | George Town, Mannadi, Moore St |
| `/guides/attar-vs-perfume-oil` | 200 | 355 | 53 | 141 | YES | 1 | 589 | Article, BreadcrumbList, FAQPage | OK |

## Prioritized Findings

### 1. [HIGH] Public HTML/meta contains sub-locality wording ('Moore Street' / 'Mannadi' / 'George Town') (Local / Owner Rule)
- **Evidence:** https://www.areesperfumes.in/: George Town, Mannadi, Moore St; https://www.areesperfumes.in/wholesale: George Town, Mannadi, Moore St; https://www.areesperfumes.in/hikma-exports: George Town, Mannadi, Moore St; https://www.areesperfumes.in/about: George Town, Mannadi, Moore Street; https://www.areesperfumes.in/contact: George Town, Mannadi, Moore St
- **Recommendation:** Per seo/rules.md, public-facing SEO copy must refer to Chennai only (prepare fix for owner approval; do not alter structured PostalAddress without owner decision).
- **Affected URLs:** `https://www.areesperfumes.in/`, `https://www.areesperfumes.in/wholesale`, `https://www.areesperfumes.in/hikma-exports`, `https://www.areesperfumes.in/about`, `https://www.areesperfumes.in/contact`, `https://www.areesperfumes.in/attar-perfume-shop-south-india`, `https://www.areesperfumes.in/product/sumaiya`, `https://www.areesperfumes.in/brand/arees`

### 2. [MEDIUM] Sitemap contains designer-named product URLs (flagged for owner review) (E-commerce / Owner Rule)
- **Evidence:** 23 URLs matched third-party designer slug hints (rule 4 / owner rule: do not expand; flag for review)
- **Recommendation:** Review flagged URLs with owner before any URL/redirect change; never expand designer/dupe targeting.
- **Affected URLs:** `https://www.areesperfumes.in/product/cr7`, `https://www.areesperfumes.in/product/ysl-homme-eu`, `https://www.areesperfumes.in/product/tom-ford-tobacco-vanilla`, `https://www.areesperfumes.in/product/ombre-nomade-louis-vuitton`, `https://www.areesperfumes.in/product/black-opium`, `https://www.areesperfumes.in/product/blu-de-chanel-am`, `https://www.areesperfumes.in/product/creed-avantis-am`, `https://www.areesperfumes.in/product/creed-silver`

### 3. [MEDIUM] Slow server response time (>1500ms) on sampled pages (Performance (Lab TTFB))
- **Evidence:** https://www.areesperfumes.in/product/sumaiya (1931ms)
- **Recommendation:** Inspect Netlify function cold-start / API fetch latency in meta function; verify field CWV in Search Console/CrUX.
- **Affected URLs:** `https://www.areesperfumes.in/product/sumaiya`

### 4. [INFO] No /llms.txt present (informational only — not a Google ranking factor) (GEO (Optional))
- **Evidence:** GET https://www.areesperfumes.in/llms.txt returned HTTP 404
- **Recommendation:** Optional only; Google Search Central states standard SEO fundamentals and crawlable factual content take precedence.
- **Affected URLs:** `https://www.areesperfumes.in/llms.txt`

---
*Read-only audit report. No website code, sitemap, GBP, or deployment was modified. All code/live changes require explicit owner approval per `seo/rules.md`.*