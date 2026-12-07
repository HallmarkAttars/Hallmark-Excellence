# Technical SEO Audit — `https://www.areesperfumes.in/`

- **Date:** 2026-12-06
- **Scope:** 9 Technical SEO Pillars (read-only live HTTP probes, `storefront/**` code inspection, deterministic audit & drift scripts)
- **Deterministic Run Outputs:**
  - `spend-guard`: `paid_service.enabled=false`, `monthly_limit_inr=0`, `spent_inr=0` (`Policy: paid calls BLOCKED`)
  - `seo_audit_engine.py`: `seo/reports/audits/audit-20261206T173513Z` — **Overall Score: `96.0 / 100`** (`CRITICAL: 0`, `HIGH: 1`, `MEDIUM: 2`, `LOW: 0`, `INFO: 1`; `439` sitemap URLs; `15` sampled pages)
  - `seo_drift.py compare`: `seo/reports/drift/drift-2026-12-06.md` — **No drift** (`CRITICAL: 0`, `WARNING: 0`, `INFO: 0` vs baseline `2026-12-06T17:30:35.740570+00:00`)
  - `crawl_website_stdlib.py`: `seo/data/crawls/crawl-20261206T173743Z` (`30` pages crawled, `341` internal links, `0` issues, `0` blocked; static HTML only; `409` of `439` sitemap URLs uncrawled/`MISSING`)

---

## Findings Sorted by Severity

### HIGH

1. **Public HTML/Meta Sub-Locality Wording Violates Chennai-Only Copy Rule**
   - **Pillar:** 5 & 6 (Canonicals/Indexability & Raw/JS Copy) + `seo/rules.md`
   - **Evidence:** `audit-20261206T173513Z/audit-data.json` flagged `George Town`, `Mannadi`, `Moore St`, or `Moore Street` on 8 of 15 sampled URLs:
     - `https://www.areesperfumes.in/`
     - `https://www.areesperfumes.in/wholesale`
     - `https://www.areesperfumes.in/hikma-exports`
     - `https://www.areesperfumes.in/about`
     - `https://www.areesperfumes.in/contact`
     - `https://www.areesperfumes.in/attar-perfume-shop-south-india`
     - `https://www.areesperfumes.in/product/sumaiya`
     - `https://www.areesperfumes.in/brand/arees`
   - **Source References:** `storefront/api/meta.js` (L516, L518, L601), `storefront/src/utils/seo.js` (L840–845, L991–993, L1113), `storefront/src/pages/Contact.jsx` (L723), `storefront/src/data/content.js`.
   - **Action for `seo-fix-preparer`:** Prepare Chennai-only public copy diffs (without altering structured `PostalAddress` unless owner approves).

---

### MEDIUM

2. **Plaintext `http://www.areesperfumes.in/` Serves HTTP 200 Without HTTPS Redirect & `http://areesperfumes.in/` Uses a 2-Hop Redirect Chain**
   - **Pillar:** 3 & 7 (Apex/Redirect Hygiene & Transport Security)
   - **Evidence (live non-redirecting probes):**
     - `http://www.areesperfumes.in/` → `HTTP 200` (`ttfb=243ms`, `Location: None`, `Strict-Transport-Security: max-age=31536000; includeSubDomains` — ignored by browsers over plaintext HTTP per RFC 6797).
     - `http://areesperfumes.in/` → `HTTP 308` → `https://areesperfumes.in/` → `HTTP 308` → `https://www.areesperfumes.in/` (2-hop redirect chain; HSTS absent on first hop).
     - `https://areesperfumes.in/` → `HTTP 308` → `https://www.areesperfumes.in/` (1-hop permanent redirect, healthy).
   - **Source References:** Hosting/DNS/Netlify TLS & domain redirect configuration (external to `storefront/netlify.toml`).
   - **Action for `seo-fix-preparer`:** Document host/CDN force-HTTPS & single-hop `http://areesperfumes.in/` → `https://www.areesperfumes.in/` rule check for owner/infra verification.

3. **Duplicate Alias Routes Serve HTTP 200 Rewrites Instead of 301 Redirects**
   - **Pillar:** 3 & 5 (Redirect Hygiene & Canonical Consolidation)
   - **Evidence (live probes):**
     - `https://www.areesperfumes.in/wholesale-attars` → `HTTP 200`, `robots=index,follow`, `canonical=https://www.areesperfumes.in/wholesale`
     - `https://www.areesperfumes.in/retail-attars` → `HTTP 200`, `robots=index,follow`, `canonical=https://www.areesperfumes.in/retail`
     - `https://www.areesperfumes.in/south-india` → `HTTP 200`, `robots=index,follow`, `canonical=https://www.areesperfumes.in/attar-perfume-shop-south-india`
   - **Source References:** `storefront/netlify.toml` (L95–98, L125–128, L135–138), `storefront/src/App.jsx` (L95, L98, L100).
   - **Action for `seo-fix-preparer`:** Prepare `301` redirect rules in `storefront/netlify.toml` (only if owner approves URL consolidation).

4. **23 Designer-Named Product Slugs in `sitemap.xml` (Flagged for Owner Review)**
   - **Pillar:** 2 (XML Sitemap Hygiene) + `seo/rules.md`
   - **Evidence:** `audit-20261206T173513Z/audit-data.json` reports `23` designer-named slugs out of `404` product URLs in `https://www.areesperfumes.in/sitemap.xml` (e.g., `/product/cr7`, `/product/ysl-homme-eu`, `/product/tom-ford-tobacco-vanilla`, `/product/ombre-nomade-louis-vuitton`, `/product/black-opium`, `/product/blu-de-chanel-am`, `/product/creed-avantis-am`, `/product/creed-silver`, `/product/cr7-2`, `/product/gucci-floral`).
   - **Source References:** Live catalogue API `/products/links` consumed by `storefront/api/sitemap.js` and `storefront/src/utils/seo.js` (L51–55, L215–219).
   - **Action for `seo-fix-preparer`:** Flag for owner decision only; never expand or target third-party designer names.

5. **Slow Lab TTFB / Cold-Start Latency (>1500 ms) on Function-Rendered Dynamic Routes**
   - **Pillar:** 8 (Performance / Lab Timing — no CrUX/CWV claims)
   - **Evidence:**
     - `https://www.areesperfumes.in/product/sumaiya`: `1547 ms` (`audit-20261206T173513Z`).
     - `https://www.areesperfumes.in/categories/nonexistent-category-check-404`: `15860 ms` on first probe (warm re-probe: `344 ms`).
   - **Source References:** `storefront/api/meta.js` (L42–43 `FETCH_TIMEOUT_MS = 5000`, `SHELL_TIMEOUT_MS = 3000`; sequential/multi-endpoint calls to `https://api.areesperfumes.in/api`).
   - **Action for `seo-fix-preparer`:** Inspect upstream API latency / Netlify cold-start caching (`s-maxage=600, stale-while-revalidate=604800` only applies to `200` responses; `404` uses `no-store`).

---

### LOW

6. **Raw-HTML Internal Link & Image Gap: 3 Non-Product Sitemap Pages Unlinked in SSR Body**
   - **Pillar:** 6 & 9 (Raw HTML vs. JS Rendering Gap & Internal Link / Orphan Integrity)
   - **Evidence:**
     - In the 30-page raw HTML crawl (`crawl-20261206T173743Z/links.csv`), 3 of 35 non-product sitemap URLs had `0` raw-HTML inbound links: `https://www.areesperfumes.in/retail`, `https://www.areesperfumes.in/attar-perfume-shop-south-india`, and `https://www.areesperfumes.in/about`. They are linked in React `Navbar`/`Footer` (`storefront/src/data/content.js` L154, L961, L969, L975) but omitted from `buildHomeBodyHtml` (`storefront/api/meta.js` L318–336), because `meta.js` does not SSR-render `<Navbar>` or `<Footer>`.
     - Raw HTML `images_total` is `0` on `14` of `15` sampled pages (`audit-20261206T173513Z`; only `/product/sumaiya` emits `<img>` in `buildProductBodyHtml`), as gallery/grid images render client-side.
     - Note: `409` of `439` sitemap URLs were outside the 30-page crawl cap (`MISSING` from full crawl).
   - **Source References:** `storefront/api/meta.js` (L318–336, L907–920), `storefront/src/components/layout/Navbar.jsx`, `storefront/src/components/layout/Footer.jsx`, `storefront/src/data/content.js`.
   - **Action for `seo-fix-preparer`:** Consider adding crawlable links to `/about`, `/retail`, and `/attar-perfume-shop-south-india` in `buildHomeBodyHtml` (`storefront/api/meta.js`).

7. **SSR vs. Hydrated `robots` Meta Mismatch on Utility Routes (`noindex,follow` vs. `noindex,nofollow`)**
   - **Pillar:** 1 & 5 (Crawlability & Indexability)
   - **Evidence:**
     - `robots.txt` intentionally omits `Disallow` on `/cart`, `/checkout`, `/track-order`, `/view-order` (per `storefront/api/robots.js` L4–6) so bots can read page-level `noindex`.
     - Server-rendered HTML from `storefront/api/meta.js` (`buildUtilitySeo`, L185) outputs `<meta name="robots" content="noindex,follow" />` on `/cart`, `/checkout`, `/track-order`, `/view-order`, `/privacy-policy`, `/terms`, `/shipping-returns` (confirmed via live probes).
     - Upon React hydration, `/cart`, `/checkout`, `/track-order`, and `/view-order` overwrite this to `noindex,nofollow`.
   - **Source References:** `storefront/api/meta.js` (L185), `storefront/src/pages/Cart.jsx` (L277, L294), `storefront/src/pages/Contact.jsx` (L718), `storefront/src/pages/TrackOrder.jsx` (L650), `storefront/src/pages/ViewOrder.jsx` (L42).
   - **Action for `seo-fix-preparer`:** Align utility pages to consistent `noindex,follow` (or `noindex,nofollow`) across SSR and React `<SEO>`.

---

### INFO / Verified Technical Strengths

- **Robots.txt & AI Crawlers (Pillar 1):** `https://www.areesperfumes.in/robots.txt` returns `HTTP 200` (`Cache-Control: public, max-age=3600, s-maxage=86400`), declares `Sitemap: https://www.areesperfumes.in/sitemap.xml`, disallows `/api/` and `/admin/`, and explicitly configures `Googlebot`, `Bingbot`, and 13 AI crawler groups (`GPTBot`, `OAI-SearchBot`, `ChatGPT-User`, `ClaudeBot`, `Claude-SearchBot`, `Claude-User`, `anthropic-ai`, `PerplexityBot`, `Perplexity-User`, `Google-Extended`, `CCBot`, `Applebot`, `Applebot-Extended`, `Amazonbot`, `meta-externalagent`, `FacebookBot`, `Bytespider`, `cohere-ai`, `YouBot`, `Diffbot`, `AI2Bot`).
- **XML Sitemap Hygiene (Pillar 2):** `439` total / `439` unique URLs (`404` products, `7` categories, `4` brands, `13` guides, `11` static); `0` duplicates, `0` non-`https://www.areesperfumes.in` hosts. Empty categories/brands (`arees-12ml`, `fancy-attar-bottles`, `roll-on-bottle-caps`, `spray-bottle-pumps`) are excluded from sitemap and return `noindex,follow` when probed directly.
- **Legacy Redirects & Brand Aliases (Pillar 3):** Live probes confirm `HTTP 301` redirects on `/categories/1`, `/3`, `/10`, `/Display%20bottles`, `/display%20bottles`, `/Face%20wash`, `/Bakhoor`, `/Roll%20on`, `/Caps`, `/Pump`, and brand aliases `/brand/oud-al-haramain` → `/brand/arees-luxury`, `/brand/misk-al-arab` → `/brand/bakhoor`, `/brand/amber-oud` → `/brand/arees-12ml`.
- **Soft-404 Protection (Pillar 4):** Nonexistent product, category, brand, guide, and catch-all routes all return real `HTTP 404` + `X-Robots-Tag: noindex, follow` + `<meta name="robots" content="noindex,follow">` + `Cache-Control: no-store` + no canonical tag.
- **Security Headers & Static Caching (Pillar 7):** Live responses on `/` include `Strict-Transport-Security`, `Content-Security-Policy`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, and `Cross-Origin-Opener-Policy`. `/assets/*` and `/fonts/*` return `public, max-age=31536000, immutable`; `/*.webp` and `/*.png` return `public, max-age=2592000, stale-while-revalidate=86400`.
- **`/llms.txt` (INFO):** Returns `HTTP 404` (informational only; not a Google ranking factor).
