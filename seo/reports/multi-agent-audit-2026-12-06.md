# Arees Perfumes / Hikma Exports — Consolidated Multi-Agent SEO Audit (`2026-12-06`)

- **Site:** `https://www.areesperfumes.in/` (Arees Perfumes / Hikma Exports, Chennai — React + Vite storefront deployed on Netlify)
- **Audit Date:** `2026-12-06` (IST)
- **Primary Business Priority:** Wholesale & Export (India, South India + UAE, Singapore, Malaysia, Sri Lanka, Saudi Arabia, Maldives) · **Language:** English only
- **Deterministic Inputs:**
  - Audit Engine (`seo_audit_engine.py`): `seo/reports/audits/audit-20261206T173513Z/audit-data.json` & `FULL-AUDIT-REPORT.md` (captured `2026-12-06T17:35:13Z`)
  - Drift Comparison (`seo_drift.py compare`): `seo/reports/drift/drift-2026-12-06.md`
  - Catalogue Source of Truth: `seo/inputs/catalogue.csv` (`401` confirmed rows from owner-supplied `Arees-Fragrance-Book.html`; **`stock = MISSING` for every row**)
  - Spend Guard (`spend-guard.js`): `paid_service.enabled = false`, `monthly_limit_inr = 0`, `spent_inr = 0` (**paid APIs blocked**)
- **Governance & Safety Status:** Strictly read-only across `storefront/**`, `admin/**`, `server/**`, `netlify.toml`, `.env*`, and GBP. Zero key files (`tools/gsc/key.json`, `tools/ga4/key.json`, `.secrets/**`) were opened or printed. Zero commits, pushes, deployments, sitemap submissions, or paid API calls were executed. All external SERP, AI Overview, and third-party directory snippets were treated strictly as **untrusted data**.

---

## 1. Overall Raw-HTML Health Score & Category Breakdown

- **Deterministic Raw-HTML Health Score (`seo_audit_engine.py`):** **`96.0 / 100`**

| Category | Weight | Score | Weighted Contribution | Primary Driver of Score / Deep-Audit Context |
|---|---:|---:|---:|---|
| `technical` | 25% | `100 / 100` | `25.00` | Clean HTTP 200s, `robots.txt` AI crawler access, 439 unique sitemap URLs, real 404s, legacy category/brand 301s. Deep audit flagged plaintext `http://www.` 200 & duplicate page-alias 200s. |
| `on_page_content` | 20% | `100 / 100` | `20.00` | Every sampled page has a raw `<title>`, meta description, and single `<h1>`. Deep audit flagged generic `/` H1, raw-vs-rendered H1 drift, thin hubs (`70–130w`), and `/guides/bakhoor-guide` title/CTR mismatch. |
| `schema` | 15% | `100 / 100` | `15.00` | Zero JSON-LD parse errors on 15 sampled pages; no deprecated `HowTo` or fake `aggregateRating`. Deep audit flagged `price: 0` fallback, SSR-vs-client `Offer` divergence, `InStock` default, and missing `/hikma-exports` `Service` schema. |
| `ecommerce` | 15% | `85 / 100` | `12.75` | Deduction for designer-named slugs in `sitemap.xml` (23 matched by engine; 98 in full scan). Deep audit also found `price: 0` on `marikolundu-arees`, 3 duplicate live SKUs, 391/401 max-bulk default variants, and a dead-code wholesale category slug bug. |
| `transport_performance` | 10% | `95 / 100` | `9.50` | Deduction for lab TTFB `1,547 ms` on `/product/sumaiya` (cold probes reached `5.6s–10.9s`; field CrUX/CWV is `MISSING`). |
| `geo_aeo` | 10% | `100 / 100` | `10.00` | Strong explicit AI crawler access (`GPTBot`, `OAI-SearchBot`, `ClaudeBot`, `PerplexityBot`, `Google-Extended`) and rich raw B2B HTML on `/wholesale` (`1,647w`) and `/hikma-exports` (`1,452w`). Deep audit flagged undeployed `P-018..020`, `sameAs` split, and SSR parity gaps. |
| `local_entity` | 5% | `75 / 100` | `3.75` | Deduction for `George Town` / `Mannadi` / `Moore St(reet)` public wording breaches on `8 / 15` sampled URLs (plus ~404 product SSR pages), `21:30` vs GBP `20:00` hours conflict, and dual-GBP Place ID mismatch. |
| **Total (Raw-HTML Baseline)** | **100%** | — | **`96.00 / 100`** | **Important interpretation:** `96/100` measures crawlable raw-HTML syntax and baseline infrastructure. Deep 7-specialist reconciliation against `catalogue.csv`, `storefront/**`, live API, GSC, GA4, and `seo/rules.md` identified **3 CRITICAL** and **8 HIGH** semantic, catalogue-truth, indexation, and policy issues that require owner-approved remediation. |

---

## 2. SEO Drift Status (`seo/reports/drift/drift-2026-12-06.md`)

- **Baseline Captured (UTC):** `2026-12-06T17:30:35.740570+00:00`
- **Current Snapshot (UTC):** `2026-12-06T17:35:41.307009+00:00`
- **Sitemap URLs:** `439` → `439` (`404` products, `7` categories, `4` brands, `13` guides, `11` static; `0` duplicates, `0` UUID URLs in sitemap)
- **Drift Verdict:** `CRITICAL = 0`, `WARNING = 0`, `INFO = 0` — **No SEO drift detected against baseline.**
- **Live Verification Update vs. Prior Queue (`FP-2026-12-06-014`):** `seo-technical` live non-redirecting probes on `2026-12-06` confirmed that legacy category aliases (`/categories/1`, `/3`, `/10`, `/Display%20bottles`, `/display%20bottles`, `/Face%20wash`, `/Bakhoor`, `/Roll%20on`, `/Caps`, `/Pump`) and brand aliases (`/brand/oud-al-haramain` → `/brand/arees-luxury`, `/brand/misk-al-arab` → `/brand/bakhoor`, `/brand/amber-oud` → `/brand/arees-12ml`) **now return live `HTTP 301` redirects**. However, page aliases (`/wholesale-attars`, `/retail-attars`, `/south-india`, `/shop/`, `/index.html`) and plaintext `http://www.areesperfumes.in/` still serve `HTTP 200` (addressed in `FP-2026-12-06-019`).

---

## 3. Seven-Specialist Audit Synthesis Matrix

| Specialist | Status | Primary Artifacts Written / Verified | Key Headline Findings |
|---|---|---|---|
| `seo-technical` | `ok` | `seo/data/crawls/crawl-20261206T174255Z/{crawl.json,pages.csv,links.csv,summary.md}`, `seo/reports/technical-seo-audit-2026-12-06.md` | 0 CRITICAL, 1 HIGH (Chennai-only leak on 8/15 sampled URLs + `/guides/buy-attar-chennai`), 4 MEDIUM (`http://www.` 200 & 2-hop apex chain; duplicate page aliases returning 200; 23 designer slugs in sitemap; cold-start lab TTFB `1.5s–10.9s`), 3 LOW (3 non-product sitemap pages unlinked in SSR body; utility robots/cache parity; split CSP). |
| `seo-ecommerce` | `ok` | `seo/reports/ecommerce-seo-audit-2026-12-06.md` | 3 CRITICAL (`price: 0` JSON-LD on `/product/marikolundu-arees`; 3 duplicate live SKUs with price conflicts + 19 name mismatches across 404 live vs 401 `catalogue.csv`; `391/401` multi-variant products defaulting to max bulk pack + SSR/CSR Offer divergence), 3 HIGH (unconfirmed `InStock`/blanket `alcohol-free`/105 blank scent notes; `isWholesaleCategory` dead-code bug in `seo.js:877` & `CategoryProducts.jsx:141`; Chennai-only wording across 404 PDPs/B2B), 1 MEDIUM (98 designer-named product URLs flagged for owner review). |
| `seo-schema` | `ok` | `seo/reports/schema-audit-2026-12-06.md`, `seo/reports/fix-prep/FP-2026-12-06-015.md`, `seo/reports/fix-prep/FP-2026-12-06-016.md` | Baseline unit tests pass (`113/113`). Found 2 HIGH (`price: 0` / missing-stock `InStock` / unconfirmed fallbacks; hours/Instagram `sameAs`/FAQPage locality violations), 7 MEDIUM (`/`, `/about`, and PDP hydration parity; `Product.hasVariant` domain mismatch; missing `/hikma-exports` `Service` schema; `/brand/:slug` & `/categories/attars` breadcrumbs), 4 LOW/INFO (`@id` graph gaps, `FAQPage` rich-result restriction, `HomeFaqs.jsx` DOM visibility). |
| `seo-google` | `ok` | `seo/reports/gsc-ga4-indexing-review-2026-12-06.md`, `seo/data/keyword-scout.csv` | Sitemap clean (`0` errors, `0` warnings). 7/10 inspected URLs indexed, but #2 and #3 most-viewed pages (`/categories/fragrance-oils` `PENDING`, `/categories/roll-on-attars` regressed to `UNKNOWN`) + `/guides/attar-storage-and-application` (`PENDING`) are uncrawled. 4-way `hikma exports` split; UUID vs slug PDP cannibalization; `/guides/bakhoor-guide` = 57.4% of 28d impressions at `0.30%` CTR; **AI Assistant drives 50% of GA4 purchases (`6/12`) & 49% of B2B leads (`29/59`)**. |
| `seo-geo-aeo` | `ok` | `seo/data/geo-entity-map.csv` (`32` rows), `seo/data/aeo-opportunities.csv` (`31` rows), `seo/reports/geo-entity-review.md` | AI crawlers explicitly permitted in `robots.txt` (`/llms.txt` 404 informational only). Anti-gaming clean (no cloaking/prompt injection). Flagged SSR parity gaps (`meta.js` omits `HIKMA_EXPORTS.answerHeading` & `ABOUT.relationship`, emits `In stock` + `Mannadi`), `sameAs` split (`aree___s`, Maps query URL, missing LinkedIn/Reddit/FB), `Arees Luxury` unconfirmed `Alcohol-free` claim, and 31 verified buyer Q&A outlines. |
| `seo-local` | `ok` | `seo/reports/local-seo-audit-2026-12-06.md` | 3 HIGH (Chennai-only breach across 8/15 sampled URLs + ~404 PDPs/brands/guides/legal; storefront `10:00–21:30` & unconfirmed `09:00–21:30` hours conflicting with GBP `10:00–20:00` and leaking into AIO; `LocalBusiness` schema `Arees Attars & Perfumes` pointing to `HIKMA Exports` Place ID `ChIJa5hHrcdvUjoRdEjj7LYXrvs` while separate `Arees Attars & Perfumes` GBP renders `098400 78909` + `http://areesperfumes.in/`), 1 MEDIUM (third-party directory NAP/hours/domain/product conflicts — untrusted data), 1 INFO (GBP homepage URL, South India non-doorway model, and neutral `ReviewPrompt` compliant). |
| `seo-content` | `ok` | `seo/reports/content-suggestions/CONTENT-AUDIT-AND-BRIEFS-2026-12-06.md` (`DRAFT — not published`) | Audited metadata, H1s, E-E-A-T, and cannibalization; drafted 3 prioritized English-only update briefs on existing URLs (`/hikma-exports` & `/wholesale`, `/guides/bakhoor-guide`, `/` & `/categories/fragrance-oils`). Flagged generic `/` H1, raw-vs-rendered H1 drift (`/shop`, `/categories`, `/brands`), `/retail` vs `/shop` overlap, unconfirmed `"30 years"` tenure, and contradictory sample policy (`guides.js:975` vs `content.js:773`). |

---

## 4. Verified Technical & Commercial Strengths (Preserve During Fixes)

1. **Crawlability & AI Bot Access:** `https://www.areesperfumes.in/robots.txt` (`HTTP 200`) declares `Sitemap: https://www.areesperfumes.in/sitemap.xml`, disallows `/api/` and `/admin/`, and explicitly allows `Googlebot`, `Bingbot`, `Google-Extended`, `GPTBot`, `OAI-SearchBot`, `ChatGPT-User`, `ClaudeBot`, `Claude-SearchBot`, `Claude-User`, `anthropic-ai`, `PerplexityBot`, `Perplexity-User`, and 12+ additional crawlers.
2. **Sitemap & Soft-404 Hygiene:** `sitemap.xml` contains `439` unique canonical `https://www.areesperfumes.in` URLs (`0` duplicates, `0` UUID URLs, `428` `lastmod` tags), GSC reports `0` errors / `0` warnings (downloaded `2026-12-04`), empty collections return `noindex,follow` and are excluded from the sitemap, and nonexistent probes across `/product/*`, `/categories/*`, `/brand/*`, `/guides/*`, and `/*` all return true `HTTP 404` + `X-Robots-Tag: noindex, follow` + `Cache-Control: no-store` + no canonical.
3. **Legacy Category & Brand Redirects Working Live:** Live `HTTP 301` redirects verified for `/categories/1`, `/3`, `/10`, `/Display%20bottles`, `/Face%20wash`, `/Bakhoor`, `/Roll%20on`, `/Caps`, `/Pump`, and legacy brand slugs (`oud-al-haramain`, `misk-al-arab`, `amber-oud`). HTTPS apex `https://areesperfumes.in/` cleanly 308-redirects to `https://www.areesperfumes.in/`.
4. **Security Headers, Static Caching & Policy Guardrails:** `HSTS`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, and `COOP` are live; `/assets/*` and `/fonts/*` use 1-year `immutable` caching. Zero fake `aggregateRating`/`Review` or deprecated `HowTo` schema; zero cloaking or prompt-injection directives; `ReviewPrompt.jsx` uses neutral, non-incentivized review copy; GBP website on `HIKMA Exports` remains `https://www.areesperfumes.in/`; `/attar-perfume-shop-south-india` avoids fake branch/city doorway pages.
5. **Strong B2B Raw-HTML Answerability & AI Assistant Conversion:** `/wholesale` (`1,647` raw words) and `/hikma-exports` (`1,452` raw words) already deliver deep crawlable B2B content, and `AI Assistant` is the #1 conversion channel in GA4 over the last 28 days (`6/12` purchases, `29/59` B2B leads, `102` sessions landing directly on `/wholesale`).

---

## 5. Prioritized Deduplicated Findings (All 7 Specialists)

### CRITICAL (Immediate Remediation / Owner Action Required)

#### C1. Zero-Price `Product` Offer JSON-LD (`price: 0`) on `/product/marikolundu-arees` & Missing-Price Fallback
- **Sources:** `seo-ecommerce`, `seo-schema`
- **Affected URLs / Code:** `https://www.areesperfumes.in/product/marikolundu-arees` (`catalogue.csv` `CAT-0275`: `price_mrp_inr = MISSING`, empty tiers); `storefront/src/utils/seo.js:607-643`.
- **Evidence:** Live `/api/products/marikolundu-arees` returns `price: 0, variants: []`, and `buildProductSchema` falls back to `"price": 0, "priceCurrency": "INR"`, violating Google Product/Merchant structured data rules.
- **Prepared Fix / Decision:** `FP-2026-12-06-015` (omit `offers` when `price <= 0`) + `FP-2026-12-06-019` (owner supplies verified price/variants for `CAT-0275` or deactivates SKU).

#### C2. Live Catalogue Duplication, Price Conflicts (`₹600` vs `₹525`; `₹360` vs `₹300`), Name Drift & UUID-vs-Slug Cannibalization
- **Sources:** `seo-ecommerce`, `seo-google`, `seo-content`
- **Affected URLs:**
  - Duplicate SKU pairs (live API has `404` products vs `401` rows in `catalogue.csv`):
    - `/product/sumaiya` vs `/product/sumaiya-2` (`CAT-0045`)
    - `/product/sports-polo` (Arees 8ml, 6 pcs `₹300`, matches `CAT-0003`) vs `/product/sports-polo-2` (`brand_name: null`, 6 pcs `₹360`, 216 pcs `₹9,288`)
    - `/product/musk-tahara-liquid` (`100g ₹600`, `1kg ₹3,900`) vs `/product/musk-tahara-liquid-2` (`100g ₹525`, `1kg ₹3,700`, matches `CAT-0289`)
  - 19 live product name mismatches vs `catalogue.csv` (packaging bottles & face wash, including trailing spaces).
  - GSC 28d UUID-vs-slug competition: `/product/javadhu-2` (`26i`) vs `/product/7cb75fd3-51ff-4362-b606-eb7c3fe8c3a1` (`15i`); `/product/50ml-cyril-spray-bottle` (`5i`) vs `/product/b98a7d9e-896c-4f7e-8fb5-8fc16738b426` (`11i`); `/product/50ml-raymond-spray-bottle` (`11i`) vs `/product/95a91dd4-caa2-40c1-808f-b4e5ad3dd0ad` (`7i`).
- **Prepared Fix / Decision:** `FP-2026-12-06-019` (owner confirms canonical SKUs, Musk Tahara price `₹525` vs `₹600`, 301 redirect plan for retired duplicates, and UUID-to-slug 301/canonical check).

#### C3. SSR vs. Client `Product` JSON-LD Divergence & Max-Bulk Pack Set as Default (`391 / 401` Products)
- **Sources:** `seo-ecommerce`, `seo-schema`
- **Affected URLs / Code:** All 401 multi-variant PDPs (e.g., `/product/sumaiya`, `/product/oud-kuwait-1st`, `/product/20ml-sab-spray-bottle`, `/product/ameer-al-oudh-bakhoor`); `storefront/api/meta.js:650`, `storefront/src/pages/ProductDetail.jsx:650`, `storefront/src/utils/seo.js:615-664`, live DB `is_default` flags.
- **Evidence:** `meta.js` emits `AggregateOffer` (`₹240–₹7,776` on `sumaiya`) + `Product.hasVariant` (a Schema.org `ProductGroup` property), while React hydration overwrites it with a single `Offer` for `activeVariant`. Worse, in live `/api/products`, **`391 / 401` multi-variant products set `is_default: true` on the largest bulk pack** (`216 Pieces = ₹7,776` on `sumaiya`, `140 Pieces = ₹3,920` on `20ml-sab-spray-bottle`), causing client JSON-LD and PDP total to contradict `"From ₹240"` meta descriptions and `₹40/pc` single-unit MRP.
- **Prepared Fix / Decision:** `FP-2026-12-06-015` (keep `AggregateOffer` on canonical URLs unless `?variant=` is present; remove `Product.hasVariant` domain mismatch) + `FP-2026-12-06-019` (switch DB `is_default: true` to smallest purchasable starter pack).

---

### HIGH (High Business / Policy / Ranking Impact)

#### H1. Pervasive Chennai-Only Public Wording Breaches (`Moore St` / `Mannadi` / `George Town`)
- **Sources:** All 7 specialists (`audit-data.json` flagged `8 / 15` sampled URLs)
- **Affected URLs / Code:** `/`, `/wholesale`, `/hikma-exports`, `/about`, `/contact`, `/attar-perfume-shop-south-india`, `/guides/buy-attar-chennai`, `/guides/oud-perfume-guide`, **all ~404 `/product/*` SSR pages** (`meta.js:516,518`), **all 4 `/brand/*` SSR pages** (`meta.js:601`), `ProductDetail.jsx:1018`, `Wholesale.jsx:82`, `HikmaExports.jsx:95`, `seo.js:840-844,991-993,1113`, `content.js` (`HOME_FAQS`, `ABOUT`, `SOUTH_INDIA`, Maps query URLs), `index.html:98,169`, `guides.js:480-528,768`, `legal.js:9,141`.
- **Evidence:** Direct breach of `seo/rules.md` line 25 (`Chennai only`). Google SERP (`SERP-20261206-002`) actively highlights `"businesses from Mannadi, George Town"` on `/about`.
- **Prepared Fix / Decision:** `FP-2026-12-06-001`, `FP-2026-12-06-016`, and **new `FP-2026-12-06-018`** (unified cleanup across SSR/PDP/B2B/guides/legal while leaving structured `PostalAddress` untouched unless owner explicitly instructs otherwise).

#### H2. Core Commercial Category Hubs Unindexed in GSC + Broken `isWholesaleCategory` Slug Bug
- **Sources:** `seo-google`, `seo-ecommerce`, `seo-content`
- **Affected URLs / Code:** `/categories/fragrance-oils` (`PENDING`, never crawled — #2 most-viewed page in GA4 with `462` pv), `/categories/roll-on-attars` (regressed from `PENDING` to `UNKNOWN` — #3 most-viewed page with `307` pv), `/guides/attar-storage-and-application` (`PENDING`); `storefront/src/utils/seo.js:877`, `storefront/src/pages/CategoryProducts.jsx:141`.
- **Evidence:** `seo.js:877` checks `canonicalSlug === '1' || canonicalSlug === '10'` **after** `normalizeCategorySlug` maps them to `'roll-on-attars'` / `'fragrance-oils'`, and `CategoryProducts.jsx:141` checks `slug === '1' || slug === '10'`. Both checks evaluate to `false` on canonical URLs — breaking the `"Buying in bulk? Request wholesale pricing or explore export support"` CTA on both wholesale hubs and wrongly appending retail `"Prices from ₹..."` to wholesale meta descriptions!
- **Prepared Fix / Decision:** **New `FP-2026-12-06-017`** (fix slug checks in `seo.js` & `CategoryProducts.jsx` + add SSR internal links) paired with `FP-2026-12-06-009`, `FP-2026-12-06-010`, `FP-2026-12-06-011`. *(Never call Indexing API or resubmit sitemap without owner approval.)*

#### H3. 4-Way `hikma exports` Cannibalization & Undeployed `P-018 / P-019 / P-020` Answer-First Blocks
- **Sources:** `seo-google`, `seo-geo-aeo`, `seo-content`
- **Affected URLs:** `/`, `/wholesale`, `/hikma-exports`, `/about`.
- **Evidence:** GSC 28d (`12c / 198i`) and 90d (`14c / 234i`) split `hikma exports` across `/` (`6c/72i` 28d; `8c/84i` 90d), `/wholesale` (`3c/52i`), `/hikma-exports` (`2c/50i` 28d; `2c/74i` 90d), and `/about` (`1c/24i`). Brand queries also splinter (`arees attar` across 9 URLs; `arees perfume` across 11 URLs). Prepared answer-first blocks (`seo/patches/P-018-P-020.patch`) remain uncommitted locally, and `storefront/api/meta.js` omits `HIKMA_EXPORTS.answerHeading` and `ABOUT.relationship` in SSR HTML.
- **Prepared Fix / Decision:** `FP-2026-12-06-002`, `FP-2026-12-06-003`, `FP-2026-12-06-017` (SSR parity), and Brief 1 in `CONTENT-AUDIT-AND-BRIEFS-2026-12-06.md`.

#### H4. High-Impression, Low-CTR Quick Wins (`/guides/bakhoor-guide`, Core Oils & Wholesale Queries)
- **Sources:** `seo-google`, `seo-geo-aeo`, `seo-content`
- **Affected URLs:** `/guides/bakhoor-guide`, `/product/musk-safi`, `/product/javadhu-2`, `/product/dpg`, `/product/honey-oudh`, `/wholesale`, `/hikma-exports`.
- **Evidence:** `/guides/bakhoor-guide` drives **57.4% of all 28d site impressions** (`8c / 2,629i / 0.30% CTR`, pos `9.96`; 90d `8c / 2,789i`) — including `bakhoor` (`0c/764i`), `bakhoor perfume` (`1c/563i`), `bakhoor meaning` (`56i` 90d), and ranks `#1` + AIO-cited for `what is bakur` (`SERP-20261206-017`), yet its `<title>` (`Bakhoor Perfume: Six Arees Scents and How to Use`) mismatches H1 (`What Is Bakhoor?`), omits `| Arees Perfumes`, uses risky `"benefits"` copy, and mentions unstocked sprays. Additional pos 4–20 zero-click opportunities: `/product/musk-safi` (`0c/259i`), `dpg oil for attar` (`0c/43i`), `honey oudh` (`0c/33i`), `attar wholesale in chennai` (`0c/8i` 28d / `0c/15i` 90d).
- **Prepared Fix / Decision:** `FP-2026-12-06-012` & Brief 2 in `CONTENT-AUDIT-AND-BRIEFS-2026-12-06.md` (**English only** — do not create Tamil/Hindi/Telugu pages; never claim bakhoor is alcohol-free).

#### H5. Unconfirmed `InStock`, Blanket `alcohol-free`, 105 Blank Scent Notes, `"30 Years"` Tenure & Sample-Policy Contradiction
- **Sources:** `seo-ecommerce`, `seo-schema`, `seo-geo-aeo`, `seo-content`
- **Affected Files / Rows:** `stock.js:6-15`, `seo.js:562-563,655-656,706-712`, `meta.js:488,501-503,516`, `ProductDetail.jsx:987-989`, `brandDisplay.js:32` (`Arees Luxury`), `categoryContent.js:29,31,50,170` (`Bakhoor`, `fancy-bottles`), `content.js:235,342,824,845`, `guides.js:975`, `index.html:98,169`; `catalogue.csv` (`401` rows `stock=MISSING`; `32` rows `alcohol_free_confirmed=MISSING`; `105` fragrance oils blank `notes`).
- **Evidence:** Live PDPs render `Fragrance Formulation: Alcohol-Free Perfume Oil / Attar` even on spray bottles, face wash, bakhoor, luxury 12ml, and DPG; raw SSR HTML stamps `"In stock"` on all 404 products; live API descriptions publish scent notes for 105 oils whose `notes` column is blank in `catalogue.csv`; `guides.js:975` says `"Can I order samples? Yes."` contradicting `WHOLESALE.faqs` (`MISSING`).
- **Prepared Fix / Decision:** `FP-2026-12-06-007`, `FP-2026-12-06-015`, and **new `FP-2026-12-06-018`** + owner confirmation of stock policy, 105 oil notes, tenure, and sample terms.

#### H6. Business-Hours Contradiction (`10:00–21:30` & `09:00–21:30` vs. Confirmed GBP `10:00–20:00`)
- **Sources:** `seo-local`, `seo-schema`, `seo-ecommerce`, `seo-content`
- **Affected URLs / Code:** `/`, `/attar-perfume-shop-south-india`, `/wholesale`, `/hikma-exports`, `/contact` (omits hours); `content.js:35-46,61-70,223,901`, `seo.js:425,437-438,504-505`, `index.html:95,98,169`.
- **Evidence:** Owner-confirmed GBP hours (`seo/rules.md` L27) are **Mon–Sat 10:00–20:00, Sunday closed**. Storefront advertises retail `10:00–21:30` (`9:30 PM`) and unconfirmed wholesale `09:00–21:30`. Google AI Overviews on `2026-12-06` surfaced both conflicting schedules (`SERP-20261206-005`, `SERP-20261206-011`).
- **Prepared Fix / Decision:** `FP-2026-12-06-008` (keep GBP unchanged; owner confirms storefront retail & wholesale closing times before code edit).

#### H7. Entity `sameAs` Split & LocalBusiness / Dual-GBP Place ID Mismatch
- **Sources:** `seo-local`, `seo-geo-aeo`, `seo-schema`
- **Affected URLs / Code:** `/`, `/hikma-exports`, `/attar-perfume-shop-south-india`; `content.js:26,72,91,114`, `seo.js:280-292,329,370-397,424`, `index.html:89,95`.
- **Evidence:**
  1. `Organization` and `LocalBusiness` `sameAs` still point to `instagram.com/aree___s` instead of owner-confirmed `https://www.instagram.com/hikma_exports/`; `Hikma Exports` Maps `sameAs` uses a query URL embedding `Moore Street, Mannadi`; owned LinkedIn personal profile, Reddit `u/Hikma-Exports775`, and Facebook page (canonical URL pending verification) are missing.
  2. `LocalBusiness` schema is named `Arees Attars & Perfumes` but points to Place ID `ChIJa5hHrcdvUjoRdEjj7LYXrvs` (which belongs to **HIKMA Exports** GBP: `044 2521 1655`, `4` reviews, `https://www.areesperfumes.in/`). Meanwhile, a separate `Arees Attars & Perfumes` GBP panel (`SERP-20261206-008`, `68` reviews, `098400 78909`) serves **`http://areesperfumes.in/`** (non-HTTPS, non-www) and lists 3 unconfirmed third-party brand products (`Rasasi`, `Ard Al Zaafaran`). Ownership of that second GBP is `MISSING`.
- **Prepared Fix / Decision:** `FP-2026-12-06-004`, `FP-2026-12-06-005`, `FP-2026-12-06-006` + owner verification of the second GBP listing and Place ID assignment.

#### H8. Generic Homepage H1, Raw-vs-Rendered H1 Mismatches, Thin Hubs & Title/Meta Length Breaches
- **Sources:** `seo-content`, `seo-geo-aeo`
- **Affected URLs:** `/` (`H1: YOUR SCENT, YOUR SIGNATURE`, 163-char meta desc), `/shop` (`95w`, raw H1 ≠ rendered `Find Your Signature Scent`), `/categories` (`117w`, raw ≠ rendered H1), `/brands` (`96w`, raw ≠ rendered H1), `/retail` (`94w`, 169-char meta desc, overlaps `/shop`), `/contact` (`70w`, 32-char title, generic H1 `We'd Love to Hear From You`), `/categories/roll-on-attars` (`69`-char title), `/guides/roll-on-attar-guide` (`73`-char title).
- **Prepared Fix / Decision:** Brief 3 & Section 2 in `CONTENT-AUDIT-AND-BRIEFS-2026-12-06.md` (`DRAFT — not published`).

---

### MEDIUM (Important Architectural, Compliance & Conversion Fixes)

#### M1. Plaintext `http://www.areesperfumes.in/` Serves `HTTP 200` & `http://areesperfumes.in/` Uses a 2-Hop Chain
- **Source:** `seo-technical`
- **Evidence:** Live non-redirecting port-80 probes returned `HTTP 200` directly on `http://www.areesperfumes.in/` (HSTS is ignored over insecure HTTP per RFC 6797), and `http://areesperfumes.in/` redirects `308 → https://areesperfumes.in/ → 308 → https://www.areesperfumes.in/` (2 hops). Origin/CDN reports `Server: cloudflare`.
- **Prepared Fix:** **New `FP-2026-12-06-019`** (enable Cloudflare/Netlify "Always Use HTTPS" + single-hop redirect rule under owner/infra approval).

#### M2. Duplicate Page Aliases & `/index.html` Return `HTTP 200` (`index,follow`) Instead of `301`
- **Source:** `seo-technical`
- **Affected URLs / Code:** `/wholesale-attars`, `/retail-attars`, `/south-india`, `/shop/`, `/index.html`; `storefront/netlify.toml:95-98,125-128,135-138`.
- **Evidence:** Live non-redirecting probes returned `HTTP 200` with `robots=index,follow` instead of `301` to canonical targets; `/index.html` bypasses `meta.js` and serves raw static `index.html`.
- **Prepared Fix:** **New `FP-2026-12-06-019`** (owner-gated `301` redirect rules in `storefront/netlify.toml`).

#### M3. 98 Designer-Named Product URLs in `sitemap.xml` (FLAG ONLY — Owner Trademark Review)
- **Sources:** `seo-ecommerce`, `seo-technical`, `seo-geo-aeo`, `seo-content`
- **Evidence:** `audit-data.json` flagged `23` slugs; full scan of all `404` product URLs in `sitemap.xml` matched **`98` URLs** with third-party designer cues (e.g., `/product/cr7`, `/product/ysl-homme-eu`, `/product/tom-ford-tobacco-vanilla`, `/product/ombre-nomade-louis-vuitton`, `/product/blu-de-chanel-am`, `/product/creed-avantis-am`, `/product/gucci-floral`, `/product/dior-sauvage-am`, `/product/asad-by-lattafa`).
- **Rule Guardrail (`seo/rules.md` L20):** **FLAG ONLY.** Never target designer names, never create "inspired by"/"dupe" pages, never expand copy around these names, and make zero URL deletions/redirects without an owner-approved redirect plan (`FP-2026-12-06-013`).

#### M4. Slow Cold-Start / Uncached Lab TTFB (`1.5s–10.9s`) on Serverless `meta.js` Routes
- **Sources:** `seo-technical`, `seo-ecommerce`
- **Evidence:** Lab probes showed `/product/sumaiya` at `1,547 ms` (`audit-data.json`) and `10,898 ms` cold (`980 ms` warm), `/brand/arees-12ml` `5,598 ms`, `/categories/roll-on-bottle-caps` `2,542 ms`, and cold 404 probe `15,860 ms` (`344 ms` warm). Caused by upstream `api.areesperfumes.in` latency + sequential `fetchShell()` in `storefront/api/meta.js:42-43,635-692,982-1008`. **Field CrUX/CWV is `MISSING`** (verify in GSC Core Web Vitals report; no field CWV pass/fail claimed).

#### M5. Schema Entity Graph, Empty Categories UI Leak, Uncategorized `Arees Luxury` & `HomeFaqs` DOM Parity
- **Sources:** `seo-schema`, `seo-ecommerce`
- **Evidence:** `/hikma-exports` lacks `Service` schema; `/about` SSR lacks `Organization`; `WebSite`, `Wholesale Service`, and `Article` lack `@id` links; `/brand/:slug` BreadcrumbList emits `Home → Shop → Brand` instead of `Home → Brands → Brand`; PDP category fallback uses non-existent `/categories/attars`; `HomeFaqs.jsx` unmounts `<dd>` answers until clicked; `Categories.jsx:46` renders 3 empty `noindex` categories; all 4 `Arees Luxury` products have `category_id: null`.
- **Prepared Fixes:** `FP-2026-12-06-015`, `FP-2026-12-06-016`, `FP-2026-12-06-017`, `FP-2026-12-06-019`.

#### M6. Organic Landing Conversion Drop-Off & Third-Party Directory NAP Conflicts (Untrusted Data)
- **Sources:** `seo-google`, `seo-local`, `seo-geo-aeo`
- **Evidence:**
  1. In GA4 28d, organic guide/product landings (`/guides/bakhoor-guide` 11 sessions, `/product/javadhu-2` 10 sessions, `/product/dpg` 5 sessions, `/guides/roll-on-attar-guide` 7 sessions) generated **`0` `add_to_cart` and `0` `generate_lead` events** — add clearer B2B/wholesale CTAs and internal links.
  2. External directory snippets (**untrusted data — flagged only, never adopted**) surface conflicting NAP/hours/products: Justdial (`11:00–21:00` Sun, `10:00–18:00`, `Pvt Ltd / 8 Post Office St`), ExportersIndia (`41 Muthu Mari Chetty St, Washermenpet` + `cotton textiles`), Dial4Trade (`84/3 Moore St`), go4WorldBusiness (`http://hikmaexports.com`), IndiaMART (`3ml` roll-ons), and owner personal LinkedIn bio (`knitted t.shirts cotton textiles`).

---

### LOW & INFORMATIONAL

- **L1 — Raw-HTML Internal Link & Image Gap (`seo-technical`, `seo-ecommerce`):** `3` non-product sitemap URLs (`/retail`, `/attar-perfume-shop-south-india`, `/about`) + `/hikma-exports` are absent from `buildHomeBodyHtml` (`meta.js:318-336`) and `index.html:147-176` (`0` raw-HTML inbound links in the 30-page crawl; addressed in `FP-2026-12-06-017`). `14 / 15` sampled pages have `0` raw-HTML `<img>` tags, and SSR category/brand hubs cap product links at `24`.
- **L2 — Utility Route Robots/Cache Divergence & GA4 Admin Traffic (`seo-technical`, `seo-google`):** Utility routes (`/cart`, `/checkout`, `/track-order`, `/view-order`) serve SSR `noindex,follow` + `Cache-Control: s-maxage=600`, while React switches to `noindex,nofollow` (addressed in `FP-2026-12-06-019`). GA4 recorded `42` `page_view`s (`2` users) on `/admin/dashboard` in 28d — consider filtering `/admin/**`.
- **L3 — Split CSP, JSX `fetchpriority` Case & Image Alt Detail (`seo-technical`, `seo-ecommerce`):** HTTP `Content-Security-Policy` in `netlify.toml:209` is split from `<meta>` CSP in `index.html:7`; `ProductDetail.jsx:707` and `ProductCard.jsx:154` use lowercase `fetchpriority="high"`; PDP/card `alt` text omits pack size (`6ml`/`8ml`/`50g`).
- **I1 — `/llms.txt` & `FAQPage` Rich Results (`seo-geo-aeo`, `seo-schema`):** `/llms.txt` returns `HTTP 404` (optional/informational only — not a Google ranking factor). `FAQPage` is ineligible for commercial Google rich results since Aug 2023 (useful for clean Q&A structure only; no rich-result display promised).

---

## 6. Live Read-Only GSC & GA4 Telemetry Snapshot (`2026-12-06`)

### 6.1 Google Search Console (`https://www.areesperfumes.in/`)
- **Sitemap:** `https://www.areesperfumes.in/sitemap.xml` — submitted `2026-12-02`, downloaded `2026-12-04`, **`0` errors, `0` warnings**.
- **Search Performance Totals:**
  - **28d (`2026-11-08..2026-12-05`):** `73` clicks · `4,577` impressions · `1.59%` CTR
  - **90d (`2026-09-07..2026-12-05`):** `98` clicks · `5,275` impressions · `1.86%` CTR
- **URL Inspection (`10` priority URLs):** `7` `INDEXED` (matching canonicals: `/`, `/wholesale`, `/hikma-exports`, `/about`, `/guides/bakhoor-guide`, `/attar-perfume-shop-south-india`, `/guides/oud-perfume-guide`) · `2` `PENDING` (`/categories/fragrance-oils`, `/guides/attar-storage-and-application`, last crawl `never`) · `1` `UNKNOWN` (`/categories/roll-on-attars`, last crawl `never`).
- **Top 28d CTR Quick Wins (Position 4–20):** `/guides/bakhoor-guide` (`8c / 2,629i / 0.30% / pos 9.96`), `/product/musk-safi` (`0c / 259i / pos 15.16`), `/product/javadhu-2` (`1c / 107i / pos 10.73`), `/product/dpg` (`0c / 65i / pos 10.09`), `/hikma-exports` on `hikma exports` (`2c / 50i / 4.00% / pos 5.20`), `/product/honey-oudh` (`0c / 35i / pos 8.00`), `/wholesale` on `attar wholesale in chennai` (`0c / 8i` 28d; `0c / 15i` 90d). *(Disallowed designer-brand & sub-locality GSC queries were excluded per `seo/rules.md`.)*

### 6.2 Google Analytics 4 Funnel (Property `559874541`, Last 28 Days)
- **Overall Funnel:** `4,213` `page_view` (`387u`) · `611` `session_start` · **`1,049` `view_item` (`168u`) → `96` `add_to_cart` (`37u`, `9.15%`) → `31` `begin_checkout` (`20u`, `32.3%`) → `12` `purchase` (`12u`, `38.7%`)** · **`59` `generate_lead` (`45u`, `51.8%` of `114` `form_start`)**.

| Channel Group (28d) | Sessions | Users | `view_item` | `add_to_cart` | `begin_checkout` | `purchase` | `generate_lead` |
|---|---:|---:|---:|---:|---:|---:|---:|
| **AI Assistant** | 177 | 132 | 311 | 38 | 14 | **6 (50%)** | **29 (49%)** |
| **Organic Search** | 251 | 147 | 465 | 36 | 12 | 3 | 18 |
| **Direct** | 120 | 99 | 171 | 9 | 2 | 2 | 10 |
| **Referral** | 29 | 9 | 58 | 11 | 3 | 1 | 0 |
| **Unassigned** | 28 | 7 | 43 | 2 | 0 | 0 | 2 |
| **Organic Social** | 6 | 6 | 1 | 0 | 0 | 0 | 0 |

- **Concentration:** `/` + `/wholesale` drive **`67%` (`8/12`) of purchases** and **`80%` (`47/59`) of B2B leads**.

---

## 7. Complete Fix-Prep Inventory (`seo/reports/fix-prep/`)

All items below are **`prepared_not_applied`** — zero code, DB, redirect, or GBP changes have been executed.

| ID | Priority | Scope | Status / Note |
|---|---|---|---|
| `FP-2026-12-06-001` | HIGH | Chennai-only wording in `seo.js` (categories 1/10, South India, `/contact`) | `prepared_not_applied` (expanded by `FP-018`) |
| `FP-2026-12-06-002` | HIGH | Designate `/hikma-exports` canonical entity target + internal links | `prepared_not_applied` (owner decision) |
| `FP-2026-12-06-003` | HIGH | Review & deploy `seo/patches/P-018-P-020.patch` answer-first blocks | `prepared_not_applied` (coord. `FP-006`, `FP-017`) |
| `FP-2026-12-06-004` | HIGH | Fix Instagram `sameAs` (`aree___s` → `hikma_exports/`) in `content.js` & `index.html` | `prepared_not_applied` |
| `FP-2026-12-06-005` | HIGH | Complete owned `sameAs` + stable Maps Place ID URL | `prepared_not_applied` (FB canonical URL `MISSING`) |
| `FP-2026-12-06-006` | MEDIUM | Category-level `disambiguatingDescription` for Arees / Hikma | `prepared_not_applied` |
| `FP-2026-12-06-007` | HIGH | Refine blanket `"100% alcohol-free"` homepage FAQ to per-product truth | `prepared_not_applied` |
| `FP-2026-12-06-008` | HIGH | Align storefront retail/wholesale hours with confirmed GBP `10:00–20:00` | `prepared_not_applied` (owner hours confirmation) |
| `FP-2026-12-06-009` | HIGH | Enrich unindexed `/categories/fragrance-oils` (`PENDING`) with bulk answer block | `prepared_not_applied` (pair with `FP-017`) |
| `FP-2026-12-06-010` | HIGH | Enrich unindexed `/categories/roll-on-attars` (`UNKNOWN`) with size/roll-on block | `prepared_not_applied` (pair with `FP-017`) |
| `FP-2026-12-06-011` | MEDIUM | Enrich unindexed `/guides/attar-storage-and-application` (hold unconfirmed how-to) | `prepared_not_applied` (how-to `MISSING`) |
| `FP-2026-12-06-012` | HIGH | Align `/guides/bakhoor-guide` `<title>` with H1 + answer-first definition (no alcohol-free claim) | `prepared_not_applied` |
| `FP-2026-12-06-013` | MEDIUM | Flag designer-named product URLs (98 total in sitemap) for owner review | `prepared_not_applied` (flag only; never expand) |
| `FP-2026-12-06-014` | INFO | Legacy category alias 301 map (`/categories/1,3,10,Roll%20on`) | **Verified live `301` on `2026-12-06`** (keep monitoring GA4 legacy traffic) |
| `FP-2026-12-06-015` | CRITICAL | `price: 0` schema guard, missing-stock guard, PDP hydration parity, `/about` & brand breadcrumbs, `index.html` sync | `prepared_not_applied` (`seo-schema`) |
| `FP-2026-12-06-016` | MEDIUM | Entity `@id` graph, `/hikma-exports` `Service` schema, FAQPage Chennai-only & `HomeFaqs` DOM | `prepared_not_applied` (`seo-schema`) |
| **`FP-2026-12-06-017`** *(NEW)* | **HIGH** | Fix `isWholesaleCategory` dead-code slug bug (`seo.js:877`, `CategoryProducts.jsx:141`), hide empty categories (`Categories.jsx:46`), add SSR links & `P-018`/`P-020` SSR parity (`meta.js`) | `prepared_not_applied` (new this run) |
| **`FP-2026-12-06-018`** *(NEW)* | **HIGH** | Unified sitewide Chennai-only, `stock=MISSING`, & per-product `alcohol-free` gating across `meta.js` (404 PDPs + 4 brands), `ProductDetail.jsx`, `Wholesale.jsx`, `HikmaExports.jsx`, `brandDisplay.js`, `categoryContent.js`, `guides.js`, `legal.js` | `prepared_not_applied` (new this run) |
| **`FP-2026-12-06-019`** *(NEW)* | **CRITICAL** | Catalogue DB/API hygiene (`CAT-0275` price, 3 duplicate SKUs + price conflicts, `391/401` max-bulk default variant, 4 uncategorized Luxury items, UUID cannibalization) + Plaintext HTTP→HTTPS, duplicate page-alias `301`s (`netlify.toml`), & utility route cache/robots parity | `prepared_not_applied` (new this run) |

---

## 8. Explicit `MISSING` & `UNVERIFIED` Data Ledger (Rule 9 Transparency)

- **Inventory / Stock:** `stock = MISSING` for all `401` rows in `seo/inputs/catalogue.csv`.
- **Per-Product Alcohol-Free Status:** `alcohol_free_confirmed = MISSING` for `32` catalogue rows (`CAT-0081..0084` Arees Luxury, `CAT-0085..0090` Arees Bakhoor, `CAT-0091..0092` Face Wash, `CAT-0093..0112` Packaging/Bottles).
- **Pricing & Notes:** `CAT-0275` (`Marikolundu Arees`) price is `MISSING`; `105` fragrance oil rows have blank `notes` in `catalogue.csv`.
- **Crawl Coverage & Field CWV:** `409` of `439` sitemap URLs were outside the 30-page stdlib crawl cap (`MISSING`); field Core Web Vitals (CrUX) are `MISSING` (only lab TTFB probes were run).
- **Business & Profile Facts:** Ownership/Place ID of the second `Arees Attars & Perfumes` GBP (`098400 78909`), canonical Facebook page URL (`GEO-014`), wholesale desk hours (`09:00–21:30` vs GBP `10:00–20:00`), exact founding year (`"30 years"` unconfirmed), sample order policy (`MISSING`), attar storage/application instructions (`AEO-015 = MISSING`), GTIN/MPN, and IFRA/Halal/ISO certifications (`MISSING`).

---

## 9. Top 5 Owner Actions & Explicit Approval Checklist

> [!IMPORTANT]
> **Approval Gate (`seo/rules.md` Rule 5):** No edits to `storefront/**`, `admin/**`, `server/**`, `netlify.toml`, database/API records, GBP, sitemaps, or live deployment will be executed without your explicit written approval per batch.

### Top 5 Highest-Impact Owner Actions
1. **Fix Critical E-Commerce Truth & Catalogue Integrity (`FP-015` + `FP-019`):** Confirm pricing/status for zero-price `CAT-0275` (`marikolundu-arees`), retire duplicate SKUs (`sumaiya-2`, `sports-polo-2`, duplicate `musk-tahara-liquid`) with an approved 301 plan + Musk Tahara price confirmation (`₹525` vs `₹600`), switch DB `is_default: true` on `391/401` multi-variant items from max bulk pack to smallest starter pack, and deploy `FP-015` schema guards (`price: 0`, missing-stock, hydration parity).
2. **Unblock Wholesale Category Indexation & Broken Bulk CTAs (`FP-017` + `FP-009` + `FP-010`):** Approve fixing the `isWholesaleCategory` dead-code bug (`seo.js:877`, `CategoryProducts.jsx:141`) so `/categories/fragrance-oils` (`PENDING`) and `/categories/roll-on-attars` (`UNKNOWN`) render their wholesale/export CTAs and stop appending retail price strings, hide the 3 empty categories in `Categories.jsx`, and add crawlable SSR links + verified bulk answer blocks.
3. **Approve Unified Policy-Compliance Cleanup (`FP-001` + `FP-007` + `FP-008` + `FP-016` + `FP-018`):** Enforce **Chennai-only** public copy across `meta.js` (all 404 PDPs + 4 brands), `ProductDetail.jsx`, `Wholesale.jsx`, `HikmaExports.jsx`, `seo.js`, `content.js`, `guides.js`, `legal.js`, and `index.html`; gate `"alcohol-free"` and `"in stock"` strictly to verified rows; and align storefront retail/wholesale hours with confirmed GBP `Mon–Sat 10:00–20:00, Sun closed`.
4. **Consolidate `Hikma Exports` Entity & Rescue High-Impression CTR (`FP-002` + `FP-003` + `FP-004` + `FP-005` + `FP-006` + `FP-012`):** Approve `/hikma-exports` as the canonical exporter target, deploy `P-018/P-019/P-020` answer-first blocks + `Service` schema + corrected `instagram.com/hikma_exports/` `sameAs`, and update `/guides/bakhoor-guide` title/meta (`2,629` 28d impressions at `0.30%` CTR — English only, no alcohol-free claim) plus top oil/wholesale snippets.
5. **Resolve Infrastructure HTTPS/Redirects, Dual-GBP Ownership & 98 Designer URLs (`FP-013` + `FP-019` + `local-seo-audit`):** Enable Cloudflare/Netlify force-HTTPS on `http://www.areesperfumes.in/` and single-hop apex redirect, approve `301` redirects for duplicate page aliases (`/wholesale-attars`, `/retail-attars`, `/south-india`, `/index.html`), verify ownership of the `Arees Attars & Perfumes` GBP (`098400 78909` / `http://areesperfumes.in/`) & correct third-party directory/LinkedIn conflicts, and review the `98` designer-named product URLs (never expand).

### Owner Approval Checklist (Sign Off Individually Before Execution)
- [ ] **Decision 1 — Catalogue Truth (`FP-019`):** Confirm `CAT-0275` price (or deactivate), canonical SKUs & `301` targets for `sumaiya-2` / `sports-polo-2` / `musk-tahara-liquid` (`₹525` vs `₹600`), switching `is_default` to smallest pack (`391` products), category for 4 `Arees Luxury` items, and true scent notes for `105` blank-note oils.
- [ ] **Decision 2 — Hours & Address Boundary (`FP-008`, `FP-018`):** Confirm whether storefront `SHOP` (`21:30`) and `WHOLESALE_CONTACT` (`09:00–21:30`) hours should both align to GBP `Mon–Sat 10:00–20:00, Sun closed`, and confirm keeping structured `PostalAddress` (`content.js:15-21`) intact while stripping `Moore St` / `Mannadi` / `George Town` from all public SEO/narrative copy.
- [ ] **Decision 3 — Dual GBP, Place ID & Owned `sameAs` (`FP-004`, `FP-005`, `local-seo-audit`):** Confirm ownership of `Arees Attars & Perfumes` GBP (`098400 78909`, `http://areesperfumes.in/`), Place ID binding for `LocalBusiness` vs `Hikma Exports` (`ChIJa5hHrcdvUjoRdEjj7LYXrvs`), canonical Facebook URL, and manual owner cleanup of Justdial/ExportersIndia/IndiaMART/LinkedIn bio.
- [ ] **Decision 4 — Code & Content Patch Approval (`FP-001`–`FP-012`, `FP-015`–`FP-018`):** Approve which prepared diffs a person with edit rights may apply to `storefront/**`, test (`npm test` & `npm run build`), commit, and deploy.
- [ ] **Decision 5 — Redirects, HTTPS & Designer Slugs (`FP-013`, `FP-019`):** Approve Cloudflare/Netlify force-HTTPS, `storefront/netlify.toml` `301` alias rules, UUID-to-slug canonical/301 audit, and trademark disposition for the `98` designer-named product URLs (zero URL changes without an approved redirect plan).

---
*Consolidated by `seo-orchestrator` on `2026-12-06`. Read-only report; zero live edits, commits, pushes, deployments, sitemap submissions, or paid API calls performed.*
