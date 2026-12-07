# Schema.org & Structured Data Validation Report — `https://www.areesperfumes.in/`

**Date:** 2026-12-06  
**Specialist:** `seo-schema`  
**Status:** Read-only audit & prepared specifications only (no files under `storefront/**` modified; no live deploy).  
**Evidence Inspected:**
- `seo/rules.md`
- `seo/reports/audits/audit-20261206T173513Z/audit-data.json` (15 sampled URLs, raw HTML JSON-LD extraction)
- `storefront/src/utils/seo.js`, `storefront/src/utils/seo.test.js` (66 passing unit tests)
- `storefront/src/components/seo/SEO.jsx`
- `storefront/api/meta.js`, `storefront/api/meta.test.js` (47 passing unit tests), `storefront/netlify/functions/meta.js`
- `storefront/index.html`, `storefront/vercel.json`, `storefront/netlify.toml`
- `storefront/src/data/content.js`, `storefront/src/data/legal.js`, `storefront/src/data/guides.js`, `storefront/src/utils/stock.js`
- `storefront/src/pages/Home.jsx`, `About.jsx`, `ProductDetail.jsx`, `CategoryProducts.jsx`, `BrandProducts.jsx`, `Wholesale.jsx`, `HikmaExports.jsx`, `SouthIndia.jsx`, `Guides.jsx`, `GuideArticle.jsx`, `Contact.jsx`, `Shop.jsx`, `Categories.jsx`, `Brands.jsx`, `Retail.jsx`, `LegalPage.jsx`
- `seo/inputs/catalogue.csv` and prior fix-prep records `seo/reports/fix-prep/FP-2026-12-06-001.md`..`014.md`

---

## 1. Executive Summary: Schema.org Syntax Validity vs. Google Rich Results Eligibility

> [!IMPORTANT]
> **Schema.org syntax validity does NOT guarantee Google Rich Results display.** Google Search evaluates structured data separately for eligibility, visible-content parity, spam/policy compliance, and algorithmic thresholds.

- **Raw HTML Extraction Baseline (`audit-data.json`):** All 15 sampled live URLs returned HTTP `200` with zero JSON-LD parse errors and zero `product_offer_issues` detected by the raw crawler check.
- **Deep Code & Parity Audit Findings:** Inspecting the actual JSON-LD builders, static HTML shell (`storefront/index.html`), serverless injection (`storefront/api/meta.js`), and React pages (`SEO.jsx`) revealed **13 concrete issues**:
  - **2 HIGH** (zero-price `Offer` fallback & unconfirmed business hours / wrong Instagram `sameAs` / Chennai-only FAQ wording in JSON-LD)
  - **7 MEDIUM** (raw HTML vs. React hydration parity gaps on `/`, `/about`, and multi-variant `/product/:id`; `Product.hasVariant` domain mismatch vs. `ProductGroup`; missing `Service` JSON-LD on `/hikma-exports`; unverified fallback product claims & `InStock` default when stock is missing; `/brand/:slug` `BreadcrumbList` path mismatch)
  - **4 LOW / INFO** (entity `@id` graph gaps on `WebSite`, `Wholesale Service`, and `Article`; `FAQPage` rich-result restriction policy note; `About.jsx` meta description drift; `Organization.logo` URL string vs. `ImageObject`)

### Schema Type Summary: Syntax Validity vs. Rich Results Eligibility

| Schema Type | Deployed URLs | Schema.org Syntax | Google Rich Results Eligibility | Key Gaps / Policy Notes |
|---|---|---|---|---|
| `Organization` | `/` (raw + React), `/hikma-exports` (raw + React), `/about` (React only) | Valid (`logo` string on `Organization`, `ImageObject` on `WebSite`/`Article`) | Eligible for Knowledge Panel / Brand Logo / Business signals (no guaranteed display) | Wrong Instagram `aree___s` (`FP-004`); Maps query URL with `Moore Street, Mannadi` (`FP-005`); missing from server HTML on `/about`; `index.html` omits `slogan`, `knowsAbout`, `areaServed`. |
| `WebSite` | `/` (raw + React) | Valid | Sitelinks Search Box rich result deprecated by Google (Nov 2024); `WebSite` name still used for site name | Missing `@id` (`https://www.areesperfumes.in/#website`). |
| `LocalBusiness` | `/` (raw + React), `/attar-perfume-shop-south-india` (raw + React) | Valid | Eligible for local entity understanding; **not** a standalone rich card | `opens: 10:00, closes: 21:30` conflicts with owner-confirmed GBP hours `10:00–20:00` (`FP-008`); wrong Instagram `aree___s` (`FP-004`). Keep `PostalAddress` & `GeoCoordinates` untouched without owner approval. |
| `Product` + `Offer` / `AggregateOffer` / `hasVariant` | `/product/:id` (single-product pages only) | Mostly valid; `hasVariant` is Schema.org domain `ProductGroup` rather than `Product` | Eligible for Product Snippets (`Offer`/`AggregateOffer`); **not** compliant with Google `ProductGroup` variants unless typed `ProductGroup` | Emits `price: 0` when price is missing/0; `api/meta.js` emits `AggregateOffer`+`hasVariant` while `ProductDetail.jsx` overwrites with single-variant `Offer` on hydration; `stock.js` defaults missing stock to `InStock`; unconfirmed fallback claims ("Pure, long-lasting attar", blanket "alcohol-free"). No `aggregateRating` emitted (compliant). |
| `BreadcrumbList` | Product, Category, Brand, Guides, Static Commercial Pages | Valid (1-based `position`, full URL `item`) | Eligible for Breadcrumb rich result on valid hierarchy | Brand page JSON-LD says `Home -> Shop -> Brand`, while `api/meta.js` raw HTML says `Home / Brands`; product fallback category slug uses non-existent `/categories/attars`; `LegalPage.jsx` emits breadcrumbs on client only (`noindex` utility pages). |
| `Service` | `/wholesale` (raw + React); **MISSING** on `/hikma-exports` | Valid on `/wholesale` | No dedicated Google SERP rich card (entity/AI clarity only) | `/wholesale` `Service.provider` lacks `@id` link to `/hikma-exports#organization` and uses unconfirmed `09:00–21:30` hours; `/hikma-exports` emits no `Service` schema. |
| `CollectionPage` + `ItemList` | `/categories/:slug`, `/brand/:slug` | Valid | Carousel rich results apply only to supported verticals (not general ecommerce); compliant with rule against `Product` on list pages | Properly avoids emitting `Product` markup on list pages; caps `ItemList` to 24 items. |
| `Article` | `/guides/:slug` | Valid | Eligible for Article metadata / headline enhancement (no guarantee) | `author` & `publisher` lack `@id: .../#organization`; `Article.image` falls back to `/Hero.webp` while `og:image` uses `/og-image.jpg`. |
| `FAQPage` | `/`, `/wholesale`, `/hikma-exports`, `/attar-perfume-shop-south-india`, `/about`, `/guides/:slug` | Valid | **Restricted since Aug 2023:** only well-known authoritative government and health sites are eligible; **not** a commercial rich-result lever here | `index.html` omits `HOME_FAQS[0]`; `HomeFaqs.jsx` defers & hides `<dd>` answers behind accordion clicks; `HOME_FAQS`, `ABOUT.faqs`, `SOUTH_INDIA.faqs` embed restricted `Moore St / Mannadi / George Town` text; `HOME_FAQS[3]` has blanket alcohol-free claim (`FP-007`). |

---

## 2. Raw HTML vs. Client-Hydrated React JSON-LD Parity Matrix

Note on routing (`storefront/vercel.json` & `storefront/netlify.toml`): Both Vercel rewrites and Netlify redirects route `/` and all public routes to `api/meta.js` / `netlify/functions/meta.js`, which injects `seo.schema` into `storefront/index.html`. However, `storefront/index.html` itself also ships hardcoded JSON-LD for `/` (and comment line 142 notes Vercel static file precedence on `/`), so `index.html` and `buildHomeSeo()` MUST stay identical.

| Route | Server-Rendered Raw HTML (`index.html` / `api/meta.js`) | Client-Hydrated React (`SEO.jsx`) | Parity Status | Discrepancy Details |
|---|---|---|---|---|
| `/` (via `index.html`) | `Organization` (partial), `WebSite`, `LocalBusiness`, `FAQPage` (5 Qs) | `Organization` (full), `WebSite`, `LocalBusiness`, `FAQPage` (6 Qs) | **DRIFT** | `index.html` omits `slogan`, `knowsAbout`, `areaServed` on `Organization`, omits `HOME_FAQS[0]` (`"What is Arees Perfumes?"`) from both `FAQPage` JSON-LD and `<main data-prerender="true">`, and has minor text drift (`"the shop"` vs `"us"`, `-` vs `—`). `HomeFaqs.jsx` also hides `<dd>` answers in the React DOM until clicked. |
| `/` (via `api/meta.js`) | `Organization`, `WebSite`, `LocalBusiness`, `FAQPage` (6 Qs) | Same 4 blocks via `Home.jsx` | **PARITY** (JSON-LD), **DOM DRIFT** (accordion) | Same JSON-LD builders (`seo.js`), except `HomeFaqs.jsx` hides `<dd>` answers in client DOM until expanded. |
| `/about` | `BreadcrumbList`, `FAQPage` (`STATIC_PAGE_SEO['/about']`) | `Organization`, `BreadcrumbList`, `FAQPage` (`About.jsx`) | **MISMATCH** | `About.jsx` injects `Organization` on hydration whereas `api/meta.js` omits it. `About.jsx` also sets a different `<meta name="description">` than `STATIC_PAGE_SEO['/about']`. |
| `/product/:id` (single variant / no variants) | `Product` (`Offer`), `BreadcrumbList` | `Product` (`Offer`), `BreadcrumbList` | **PARITY** | Both invoke `buildProductSeo(product, ...)`. |
| `/product/:id` (multi-variant) | `Product` (`AggregateOffer` + `hasVariant[]`), `BreadcrumbList` | `Product` (`Offer` for default/selected `activeVariant`), `BreadcrumbList` | **MISMATCH** | `api/meta.js` calls `buildProductSeo(product)` (`variant = null`), emitting `AggregateOffer` + `hasVariant`. `ProductDetail.jsx` line 650 always resolves `activeVariant` (`chosenVariant` falls back to `defaultVariant || variants[0]`), replacing `AggregateOffer`+`hasVariant` with a single-variant `Offer` on hydration. |
| `/categories/:slug` | `BreadcrumbList`, `CollectionPage` (`ItemList` up to 24) | `BreadcrumbList`, `CollectionPage` (`ItemList` up to 24) | **PARITY** | Both invoke `buildCategorySeo(category, slug, { products })`. Note: React UI (`CategoryProducts.jsx`) lacks visible `Home / Categories / Name` breadcrumb trail (shows `← All Categories` back link only). |
| `/brand/:slug` | `BreadcrumbList`, `CollectionPage` (`ItemList` up to 24) | `BreadcrumbList`, `CollectionPage` (`ItemList` up to 24) | **PARITY** (JSON-LD), **TRAIL MISMATCH** | Both invoke `buildBrandSeo(...)`. JSON-LD emits `Home -> Shop -> Brand`, while `buildBrandBodyHtml` renders `Home / Brands` and `BrandProducts.jsx` renders no visible breadcrumb. |
| `/wholesale` | `Service`, `FAQPage`, `BreadcrumbList` | `Service`, `FAQPage`, `BreadcrumbList` | **PARITY** | Both invoke `buildWholesaleSeo()`. |
| `/hikma-exports` | `Organization`, `FAQPage`, `BreadcrumbList` | `Organization`, `FAQPage`, `BreadcrumbList` | **PARITY** (`Service` missing on both) | Both invoke `buildHikmaExportsSeo()`. Missing `Service` node on both. |
| `/attar-perfume-shop-south-india` | `BreadcrumbList`, `FAQPage`, `LocalBusiness` | `BreadcrumbList`, `FAQPage`, `LocalBusiness` | **PARITY** | Both invoke `buildSouthIndiaSeo()`. |
| `/guides` | `BreadcrumbList` | `BreadcrumbList` | **PARITY** | Both invoke `buildGuidesIndexSeo()`. |
| `/guides/:slug` | `Article`, `FAQPage`, `BreadcrumbList` | `Article`, `FAQPage`, `BreadcrumbList` | **PARITY** | Both invoke `buildGuideSeo(guide)`. Visible breadcrumb shows `guide.category` while JSON-LD uses `guide.title`. |
| `/shop`, `/categories`, `/brands`, `/retail`, `/contact` | `BreadcrumbList` | `BreadcrumbList` | **PARITY** | Titles/descriptions/breadcrumbs match `STATIC_PAGE_SEO`. |
| `/privacy-policy`, `/terms`, `/shipping-returns` (`noindex,follow`) | `schema: []` (`buildUtilitySeo`) | `BreadcrumbList` (`LegalPage.jsx`) | **MISMATCH** | Utility pages are `noindex,follow`; minor parity mismatch only. |

---

## 3. Detailed Validation Findings

### 3.1 `Product`, `Offer`, `AggregateOffer`, and `hasVariant` (`storefront/src/utils/seo.js:546-665`)

1. **[HIGH] Zero-price `Offer` fallback (`seo.js:635-642` & `607-614`):**
   - When a product has no active variants with positive price and `product.price` is `0`, `null`, `undefined`, or `NaN`, `buildProductSchema` emits `"@type": "Offer", "price": 0, "priceCurrency": "INR"`.
   - Similarly, if an explicit `variant` argument is passed with `price: 0` or missing `total_price`, line 611 emits `price: 0`.
   - Violates Google Merchant / Product Snippet requirements (positive price required for `Offer`) and `seo-schema` Rule 2 (`never emit 0 or bulk-only prices as single-unit prices`).
2. **[MEDIUM] `Product.hasVariant` Schema.org domain mismatch & SSR/CSR switch (`seo.js:615-664`, `ProductDetail.jsx:650`):**
   - `buildProductSchema` attaches `hasVariant` directly to `@type: 'Product'`. In Schema.org, `hasVariant` has domain `ProductGroup` (`https://schema.org/ProductGroup`), not `Product`, and Google's Product Variants structured data requires `ProductGroup` + `variesBy` + `hasVariant` (with `Product` entries) or `Product` + `AggregateOffer`.
   - Furthermore, `api/meta.js` emits `AggregateOffer` + `hasVariant`, whereas `ProductDetail.jsx` overrides it with a single-variant `Offer` on hydration.
3. **[MEDIUM] Missing stock defaulted to `InStock` (`storefront/src/utils/stock.js:6-15`, `seo.js:562-563`):**
   - `isProductInStock(product)` returns `true` when both `product.is_in_stock` and `product.stock` are `undefined` or `null`.
   - Per `seo/rules.md`, `catalogue.csv` records `stock = MISSING` for all 401 rows. While live database rows with explicit boolean `is_in_stock` are valid, any product object lacking `is_in_stock` and `stock` should NOT default to `https://schema.org/InStock` (omit `availability` or require explicit boolean/stock signal).
4. **[MEDIUM] Unverified claims in `Product` schema/meta fallbacks (`seo.js:655-656`, `748`, `752`):**
   - `buildProductSchema` line 656 fallback description: `"Shop ${productName} from Arees Perfumes. Pure, long-lasting attar crafted with excellence in Chennai."` — asserts `"Pure, long-lasting attar"` for any product missing a DB description (even bakhoor, luxury, face wash, or unconfirmed items), breaching `seo/rules.md` Rule 2.
   - `buildProductSeo` lines 712, 748, 752 emit `"alcohol-free"` unconditionally for all non-packaging products without checking per-product confirmation (`alcohol_free_confirmed=MISSING` for bakhoor and luxury in `catalogue.csv`).
5. **[LOW] Return policy verification (`seo.js:595-601`):**
   - Verified: `merchantReturnDays: 23` and `merchantReturnLink: https://www.areesperfumes.in/shipping-returns` match visible copy in `storefront/src/data/legal.js` lines 103 & 165 (`"within 23 days of delivery"`). No fake claim here.
6. **[LOW] Fake/unverified `aggregateRating` check (`seo.js:546-665`):**
   - Verified compliant: `buildProductSchema` does NOT emit `aggregateRating` or `review` even when `product.rating` / `product.review_count` exist (protected by `seo.test.js:571-580`). Keep this guard intact.

### 3.2 `Organization`, `WebSite`, and `LocalBusiness`

1. **[HIGH] Business hours contradiction (`content.js:39-46, 63-70`, `index.html:95, 98, 169`, `seo.js:425, 434-439, 501-506`):**
   - `SHOP.hoursSpecification` and `index.html` emit `opens: "10:00", closes: "21:30"`, whereas `seo/rules.md` line 27 confirms GBP hours are **Mon–Sat 10:00–20:00, Sunday closed**. (Covered in `FP-2026-12-06-008`; owner confirmation gate applies before edit.)
   - `WHOLESALE_CONTACT.hoursSpecification` (`09:00–21:30`) is unconfirmed in `seo/rules.md` (`MISSING`).
2. **[HIGH] Wrong Instagram URL & query Maps URL in `sameAs` (`content.js:114`, `index.html:89, 95`, `seo.js:280-292, 329, 424`):**
   - `https://www.instagram.com/aree___s` is emitted instead of the owner-confirmed `https://www.instagram.com/hikma_exports/` (`FP-2026-12-06-004`).
   - `parentOrganization.sameAs` (`seo.js:329`) and `buildHikmaExportsSchema.hasMap` (`seo.js:424`) use a Maps search query URL containing `Moore Street, Mannadi` (`FP-2026-12-06-005`).
   - Verified: No directory links (Justdial, IndiaMART, etc.) appear in any `sameAs` array.
3. **[LOW] `PostalAddress` & `GeoCoordinates` (`content.js:15-21, 49-53`):**
   - Structured `PostalAddress` (`83 & 84, Moore St, Mannadi, George Town, Chennai, Tamil Nadu, 600001, IN`) and `GeoCoordinates` (`13.094717, 80.290871`) are **kept unchanged** per mandatory owner local rules (never alter without explicit owner confirmation).
4. **[LOW] `WebSite` & `Organization` `@id` graph & logo format (`seo.js:295-367`):**
   - `buildWebSiteSchema()` lacks `@id: "https://www.areesperfumes.in/#website"`.
   - `buildOrganizationSchema()` uses string `logo` instead of `{ '@type': 'ImageObject', url: ... }` used in `WebSite` and `Article`.

### 3.3 `Service` (`/wholesale` and `/hikma-exports`)

1. **[MEDIUM] Missing `Service` JSON-LD on `/hikma-exports` (`seo.js:966-986`, `audit-data.json:262-266`):**
   - `/hikma-exports` visibly details wholesale, private-label, and export supply (`HIKMA_EXPORTS.offerings`), yet emits only `Organization`, `FAQPage`, and `BreadcrumbList` — no `Service` schema.
2. **[LOW] `/wholesale` `Service.provider` missing `@id` (`seo.js:481-492`):**
   - Embeds an inline `Organization` for `Hikma Exports` without `'@id': 'https://www.areesperfumes.in/hikma-exports#organization'`, disconnecting the entity graph. Also embeds unconfirmed `09:00–21:30` `hoursAvailable`.

### 3.4 `BreadcrumbList`, `Article`, and `FAQPage`

1. **[MEDIUM] `/brand/:slug` `BreadcrumbList` path mismatch (`seo.js:917-921` vs `api/meta.js:595`):**
   - JSON-LD emits `Home -> Shop -> BrandName`, while raw HTML `<nav>` renders `Home / Brands` (and `/brands` is an active indexable page).
   - Product breadcrumb fallback (`seo.js:769`, `ProductDetail.jsx:683`) falls back to `/categories/attars`, a non-existent category URL (live slug is `roll-on-attars`).
2. **[HIGH] Chennai-only public wording rule inside `FAQPage` JSON-LD (`content.js:223, 381, 901`, `index.html:98`):**
   - `HOME_FAQS[1]`, `ABOUT.faqs[3]`, `SOUTH_INDIA.faqs[0]`, and `index.html:98` emit `"Moore St, Mannadi, George Town"` / `"Moore Street, Mannadi, George Town"` inside `FAQPage.mainEntity[].acceptedAnswer.text`, conflicting with `seo/rules.md` line 25 (`Chennai only` in public-facing SEO copy).
3. **[INFO] `FAQPage` & `HowTo` Rich Results Status:**
   - Verified: No `HowTo` schema exists anywhere in the codebase (good — Google deprecated HowTo rich results).
   - `FAQPage` is valid Schema.org and useful for Q&A extraction, **but ineligible for Google FAQ rich results** on commercial/ecommerce sites (restricted to authoritative govt/health sites since Aug 2023).
   - On `/`, `HomeFaqs.jsx` lazy-loads FAQs and omits `<dd>` answers from the DOM until clicked; if `FAQPage` stays on `/`, answers should be visible in the DOM (e.g. CSS-collapsed `<details>` or CSS-hidden panel rather than unmounted `{isOpen ? <dd>... : null}`) so JS-rendered DOM matches `FAQPage` JSON-LD.
4. **[LOW] `Article` entity linking (`seo.js:1030-1060`):**
   - `author` and `publisher` lack `'@id': 'https://www.areesperfumes.in/#organization'`.

---

## 4. `MISSING` Business Facts Inventory

Per `seo/rules.md` Rules 1 & 9, the following Schema.org-relevant facts are **unconfirmed / absent** in owner-verified sources and are marked `MISSING` (never fabricated):

| Fact / Schema Property | Current State | Status |
|---|---|---|
| `Organization.foundingDate` | Copy says `"30 years of experience"`, no exact year confirmed | `MISSING` |
| `Product.gtin` / `gtin13` / `mpn` | Not present in `catalogue.csv` or DB payload | `MISSING` |
| `Offer.availability` when `is_in_stock` is absent | `catalogue.csv` `stock = MISSING` for all 401 rows; `stock.js` defaults `undefined` to `InStock` | `MISSING` (unless DB supplies explicit `is_in_stock`) |
| `Product.aggregateRating` / `Review` | Product-level verified reviews not in catalogue; `CustomerLove` is homepage-only | `MISSING` (correctly omitted from `Product` schema) |
| Certifications (`hasCertification`, IFRA, Halal, ISO) | No certificates confirmed in `seo/rules.md` or `catalogue.csv` | `MISSING` |
| Alcohol-free confirmation for Bakhoor / Luxury / Packaging | `catalogue.csv` marks `alcohol_free_confirmed = MISSING` | `MISSING` |
| Wholesale desk confirmed hours | `09:00–21:30` appears in `content.js`, not confirmed in `seo/rules.md` | `MISSING` (requires owner confirmation) |
| Separate Google Place ID for Hikma Exports | Only shop Place ID (`ChIJa5hHrcdvUjoRdEjj7LYXrvs`) is verified | `MISSING` |
| Facebook canonical URL | Flagged in `FP-2026-12-06-005` as needing owner re-verification | `MISSING` |

---

## 5. Prepared Fix Specifications (for `seo-fix-preparer` / Owner Review)

All code diffs and unit-test cases are packaged as `prepared_not_applied` under `seo/reports/fix-prep/`:
1. **`seo/reports/fix-prep/FP-2026-12-06-015.md`** — Product pricing (`price: 0` guard) & stock safety, `AggregateOffer`/`Offer` hydration parity, unconfirmed product claim guards, `/about` `Organization` raw/React parity, `/brand/:slug` & `/product/:id` breadcrumb fixes, and `index.html` static JSON-LD sync.
2. **`seo/reports/fix-prep/FP-2026-12-06-016.md`** — Entity graph `@id` reconciliation (`WebSite`, `Wholesale Service`, `Article`), `/hikma-exports` `Service` schema addition, and `FAQPage` Chennai-only wording / DOM visibility alignment (paired with `FP-2026-12-06-004`, `005`, `007`, `008`).
