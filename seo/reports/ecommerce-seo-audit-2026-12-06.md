# E-Commerce & Wholesale/Export SEO Audit — Arees Perfumes (`https://www.areesperfumes.in/`)

- **Date:** 2026-12-06
- **Specialist:** `seo-ecommerce`
- **Status:** Read-only audit (`storefront/**` untouched; all fixes proposed for owner review/approval per `seo/rules.md`)
- **Verified Sources Inspected:**
  - `seo/rules.md` and `.agents/skills/ecommerce-seo/SKILL.md`
  - `seo/inputs/catalogue.csv` (401 confirmed rows parsed from `Arees-Fragrance-Book.html`)
  - `seo/reports/audits/audit-20261206T173513Z/audit-data.json` & `FULL-AUDIT-REPORT.md`
  - Storefront code: `storefront/src/utils/seo.js`, `storefront/api/meta.js`, `storefront/api/sitemap.js`, `storefront/src/pages/ProductDetail.jsx`, `storefront/src/pages/CategoryProducts.jsx`, `storefront/src/pages/BrandProducts.jsx`, `storefront/src/pages/Categories.jsx`, `storefront/src/pages/Wholesale.jsx`, `storefront/src/pages/HikmaExports.jsx`, `storefront/src/pages/Retail.jsx`, `storefront/src/components/product/ProductCard.jsx`, `storefront/src/utils/stock.js`, `storefront/src/utils/productPricing.js`, `storefront/src/utils/brandDisplay.js`, `storefront/src/data/content.js`, `storefront/src/data/categoryContent.js`, `storefront/src/data/legal.js`, `storefront/index.html`
  - Live read-only checks against `https://www.areesperfumes.in/sitemap.xml`, sampled live HTML pages, and public API (`https://api.areesperfumes.in/api/products?limit=500`, `/categories`, `/brands`)

---

## Executive Summary

The technical SEO foundation (`robots.txt`, `sitemap.xml`, server-rendered `<head>` + `data-prerender` HTML in `storefront/api/meta.js`, canonical apex 308 redirect, 404 handling, and empty-collection `noindex,follow`) is solid. However, reconciling the live site and `storefront/` code against `seo/inputs/catalogue.csv` surfaced **critical e-commerce truth, structured-data, pricing, duplication, and owner-rule compliance gaps**:

1. **Catalogue vs Live API Drift & Duplicate URLs (CRITICAL):** Live `/api/products` has **404** active products vs **401** rows in `catalogue.csv`, including **3 duplicate live product URLs** (`sumaiya-2`, `sports-polo-2`, `musk-tahara-liquid` vs `musk-tahara-liquid-2`) with conflicting prices (`₹600` vs `₹525` on Musk Tahara Liquid; `₹360` vs `₹300` on Sports Polo 6-pack), plus **19 product name mismatches** (mostly packaging & face wash) and **4 `Arees Luxury` products missing `category_id`/`category_name`**.
2. **Zero-Price `Product` JSON-LD & SSR vs Client Schema Divergence (CRITICAL):** `https://www.areesperfumes.in/product/marikolundu-arees` (`CAT-0275`, `price_mrp_inr=MISSING`) emits `"price": 0` in live `Offer` JSON-LD. Across **391 of 401** multi-variant products, `is_default: true` is set on the **largest bulk pack** (e.g., `216 Pieces` = `₹7,776` on `sumaiya`, `140 Pieces` = `₹3,920` on `20ml-sab-spray-bottle`), causing SSR HTML (`AggregateOffer` from lowest pack to highest pack, e.g., `₹240–₹7,776`) to diverge from client-hydrated JSON-LD (`Offer` for the max bulk pack `₹7,776`), while meta descriptions quote the minimum pack (`From ₹240`) rather than single-unit MRP (`₹40/pc`).
3. **Unconfirmed `stock` (`InStock`) and Blanket `alcohol-free` Claims (HIGH):** `catalogue.csv` marks `stock=MISSING` for all 401 rows and `alcohol_free_confirmed=MISSING` for 32 rows (12 non-packaging items: 6 bakhoor, 4 luxury 12ml, 2 face wash + 20 packaging/spray bottles). Yet live code forces `availability: InStock` / `"in stock"` across all 404 products (`stock.js`, `seo.js`, `meta.js`), stamps `"alcohol-free"` into meta descriptions of bakhoor/luxury/face wash (`seo.js:712`), and hardcodes `"Alcohol-Free Perfume Oil / Attar"` in the specs table on every PDP (`ProductDetail.jsx:988`), even for spray bottles and face wash.
4. **Unconfirmed Scent Notes on Live Fragrance Oils (HIGH):** 105 fragrance oil rows in `catalogue.csv` have blank `notes`, yet live API product descriptions publish specific note lists (e.g., `CAT-0119` Akoya Gissah, `CAT-0122` Amber Oudh Rasasi QI, `CAT-0125` Ameer Al Oudh ME, `CAT-0127` Aqua Di Gio AM, `CAT-0135` Asad By Lattafa).
5. **Owner Rules — Sub-Locality Wording & Designer-Named URLs (HIGH / MEDIUM):** Public SSR HTML and copy still include `"Mannadi"`, `"George Town"`, and `"Moore St(reet)"` across `/product/*`, `/brand/arees`, `/brand/dahab`, `/wholesale`, `/hikma-exports`, `/about`, `/contact`, `/attar-perfume-shop-south-india`, and legal pages. Additionally, **98 product URLs** in live `sitemap.xml` contain designer/third-party brand hints (23 flagged in `audit-data.json`) — flagged strictly for owner review, never to be expanded.

---

## Prioritized Findings & Recommendations

### 1. [CRITICAL] Zero-Price Product Schema (`price: 0`) & Missing Catalogue Prices
- **Affected URLs & IDs:**
  - `https://www.areesperfumes.in/product/marikolundu-arees` (`catalogue.csv` `CAT-0275`: `price_mrp_inr=MISSING`, `price_tiers_100_250_500_1kg=,,,`)
  - Also note `CAT-0196` (`Dpg`, live `/product/dpg` has `₹800 / 1000g`) and `CAT-0296` (`Open Me`, live `/product/open-me` has `₹2,100 / 1000g`) have `price_mrp_inr=MISSING` in `catalogue.csv` (1 kg tier only).
- **Evidence:**
  - Live `/api/products/marikolundu-arees` returns `price: 0, variants: []`.
  - `storefront/src/utils/seo.js:635-642` falls back to `price: Number.isFinite(price) && price > 0 ? price : 0`.
  - Live HTML on `/product/marikolundu-arees` emits `Offer` JSON-LD with `"price": 0, "priceCurrency": "INR"`.
- **Impact:** Invalid `Offer` price (`0`) violates Google Search Central Product/Merchant listing guidelines and causes immediate Merchant Center disapproval.
- **Recommended Action (Prepared for Owner Approval):**
  1. Owner to confirm real pricing/variants for `CAT-0275` (`MARIKOLUNDU AREES`) or deactivate it from public indexable catalogue until priced.
  2. In `storefront/src/utils/seo.js` (`buildProductSchema`), omit `offers` (or omit `Product` Offer schema and display `"Price on request — contact Chennai wholesale desk"`) whenever `price <= 0`, never emitting `price: 0`.

---

### 2. [CRITICAL] Live Catalogue Duplication, Name Drift & Price Conflicts (404 Live vs 401 `catalogue.csv`)
- **Affected URLs & IDs:**
  - `https://www.areesperfumes.in/product/sumaiya` vs duplicate `https://www.areesperfumes.in/product/sumaiya-2` (`CAT-0045`)
  - `https://www.areesperfumes.in/product/sports-polo` (`Arees 8ml`, 6 pcs ₹300 / ₹50 pc, matches `CAT-0003`) vs duplicate `https://www.areesperfumes.in/product/sports-polo-2` (`SPORTS POLO`, `brand_name: null`, 6 pcs ₹360 / ₹60 pc, 216 pcs ₹9,288)
  - `https://www.areesperfumes.in/product/musk-tahara-liquid` (100 g `₹600`, 1 kg `₹3,900`) vs `https://www.areesperfumes.in/product/musk-tahara-liquid-2` (100 g `₹525`, 1 kg `₹3,700`, matching `CAT-0289`)
  - 19 naming discrepancies between `catalogue.csv` and live API (e.g., `CAT-0091` `Rice Water & Hyaluronic Face Wash` vs `Rice Water Face wash `, `CAT-0092` `Papaya & Niacinamide Face Wash` vs `Papaya Facewash `, `CAT-0093`–`CAT-0094` `6ml Glass Roll-On Bottle` / `8ml Roll-On Bottle Set` vs `6ML ROLL-ON BOTTLE ` / `8 ROLL-ON BOTTLE SET`, `CAT-0098`–`CAT-0112` spray bottles).
- **Evidence:** Live `/api/products?limit=500` returned 404 products; `Roll on Attars` has `43` Arees 8ml + `37` Dahab 6ml + `2` with `brand_name: null` (`sports-polo-2` and one other unbranded roll-on).
- **Impact:** Keyword cannibalization between duplicate product URLs, split crawl/link equity, and Merchant Center / customer price confusion (`₹600` vs `₹525` for `Musk Tahara Liquid`; `₹360` vs `₹300` for `Sports Polo`).
- **Recommended Action:**
  - Owner to audit and confirm which duplicate record (`sumaiya-2`, `sports-polo-2`, and either `musk-tahara-liquid` or `musk-tahara-liquid-2`) should be retired with an approved 301 redirect plan to the canonical SKU, and confirm the correct live price for `CAT-0289` (`Musk Tahara Liquid`: `₹525` vs `₹600`).
  - Reconcile the 19 live product names/titles with `catalogue.csv` (e.g., keeping `Rice Water & Hyaluronic Face Wash` / `Papaya & Niacinamide Face Wash` accurate and removing trailing spaces in DB names).

---

### 3. [CRITICAL] Offer / Variant Schema Divergence & Bulk Pack Misrepresentation
- **Affected Files & URLs:**
  - `storefront/src/utils/seo.js:546-665, 670-789`
  - `storefront/api/meta.js:480-522, 650`
  - `storefront/src/pages/ProductDetail.jsx:237-247, 650, 731-747`
  - All 401 multi-variant products (e.g., `/product/sumaiya`, `/product/cr7`, `/product/oud-kuwait-1st`, `/product/oudh-luxury`, `/product/ameer-al-oudh-bakhoor`, `/product/plain-canter-bottle`, `/product/20ml-sab-spray-bottle`, `/product/30ml-victor-spray-bottle-2`, `/product/rice-water-face-wash`).
- **Evidence:**
  1. **SSR vs Client JSON-LD Mismatch:** `meta.js:650` calls `buildProductSeo(product)` without `variant`, emitting `AggregateOffer` (`lowPrice` = smallest pack, `highPrice` = largest pack) + `hasVariant`. After React mounts, `ProductDetail.jsx:650` calls `buildProductSeo(product, { variant: activeVariant })`, replacing `AggregateOffer` in `<head>` with a single `Offer` for `activeVariant`.
  2. **Largest Bulk Pack Selected by Default (`391 / 401` multi-variant products):** In the live API, `is_default: true` is placed on the **maximum bulk pack** (`216 Pieces = ₹7,776` on `sumaiya`; `140 Pieces = ₹3,920` on `20ml-sab-spray-bottle`; `126 Pieces = ₹5,292` on `30ml-victor-spray-bottle-2`; `36 Pieces = ₹6,480` on `ameer-al-oudh-bakhoor`; `500 Gram = ₹11,000` on `oud-kuwait-1st`).
  3. **Meta Description vs Visible Price vs Schema Price:** For `sumaiya`, `catalogue.csv` single-piece MRP is `₹40`; meta description says `"From ₹240"` (6-piece minimum pack); visible PDP top line shows `"₹40 / piece"` while bottom total defaults to `"₹7,776 TOTAL"` (216 pcs); SSR `AggregateOffer` says `lowPrice: 240, highPrice: 7776`; client `Offer` says `price: 7776`.
  4. **`hasVariant` Child URLs Omit `?variant=`:** `seo.js:624-633` sets `offers.url = productUrl` identically on all variants instead of `${productUrl}?variant=${item.id}`, even though `ProductDetail.jsx:102,165` already supports `?variant=<id>`.
  5. **Packaging Bulk Tiers vs Unit Prices:** `CAT-0093`–`CAT-0097` (`6ml Glass Roll-On Bottle` ₹6.00/pc, `Plain Canter Bottle` ₹150/pc) are only purchasable in bulk packs (`12 pcs ₹1,800` to `60 pcs ₹7,200`), which is appropriately framed as wholesale packaging in `title`, though `Product.name` in `AggregateOffer` should clearly denote pack quantities.
- **Recommended Action:**
  - Set `is_default: true` in the DB/API on the **smallest purchasable retail/starter pack** (e.g., `6 Pieces` / `3 Pieces` / `2 Pieces` / `100 Gram`) rather than the 216-piece / 1 kg maximum bulk tier, so default visible total matches `lowPrice` and `From ₹...` meta copy.
  - Keep `AggregateOffer` + `hasVariant` consistent between SSR (`meta.js`) and client (`ProductDetail.jsx`) on canonical `/product/:slug` URLs (or only emit single `Offer` when `?variant=` is explicitly in the URL), and include `?variant=${item.id}` on each `hasVariant.offers.url` (note: canonical must still point to `/product/:slug` without `?variant=` so variants don't fragment indexing).
  - Clearly distinguish per-unit MRP (e.g., `₹40/pc MRP, sold in packs from 6 pcs / ₹240`) in visible PDP copy and meta descriptions where minimum pack > 1 piece.

---

### 4. [HIGH] Unconfirmed `stock` (`InStock`) & Blanket `alcohol-free` Claims Violate `seo/rules.md`
- **Affected Files & IDs:**
  - `storefront/src/utils/stock.js:6-15`
  - `storefront/src/utils/seo.js:562-563, 706-712`
  - `storefront/api/meta.js:501-503`
  - `storefront/src/pages/ProductDetail.jsx:986-989`
  - `catalogue.csv`: All 401 rows (`stock=MISSING`); 32 rows (`alcohol_free_confirmed=MISSING`: `CAT-0081`–`CAT-0084` Luxury, `CAT-0085`–`CAT-0090` Bakhoor, `CAT-0091`–`CAT-0092` Face Wash, `CAT-0093`–`CAT-0112` Packaging/Spray Bottles).
- **Evidence:**
  - Live `/api/products` sets `is_in_stock: true` and `stock: 1` on all 404 products while every variant has `stock: 0`. Meanwhile `stock.js:14` returns `true` even when `is_in_stock` and `stock` are both null/undefined, and `meta.js:501` checks `product.is_in_stock !== false`.
  - `seo.js:712` appends `'alcohol-free'` to `<meta name="description">` for **every non-packaging product**, causing live pages `/product/ameer-al-oudh-bakhoor`, `/product/oudh-luxury`, `/product/rice-water-face-wash`, etc. to claim `alcohol-free` in `<meta name="description">` despite `alcohol_free_confirmed=MISSING` in `catalogue.csv`.
  - `ProductDetail.jsx:987-989` unconditionally renders `Fragrance Formulation: Alcohol-Free Perfume Oil / Attar` on **all 404 products**, including `20ml SAB SPRAY BOTTLE`, `Plain Canter Bottle`, `DPG` (dipropylene glycol carrier), `Rice Water Face wash`, and `Bakhoor`!
- **Recommended Action:**
  - Gate `"alcohol-free"` in `seo.js` and `"Fragrance Formulation"` in `ProductDetail.jsx` strictly to verified `alcohol_free_confirmed === true` (Arees 8ml, Dahab 6ml, Arees Oils fragrance oils — excluding carrier `DPG` unless confirmed, and excluding bakhoor, luxury 12ml, face wash, and all packaging/bottles). Do not render `"Alcohol-Free Perfume Oil / Attar"` on packaging or cosmetics.
  - Reconcile stock truth with the owner: per `seo/rules.md`, if real inventory/stock tracking is `MISSING`, avoid hardcoding `"in stock"` in meta descriptions and fallback helpers unless live stock is genuinely maintained per SKU.

---

### 5. [HIGH] Unconfirmed Scent Notes in Live Descriptions (105 Fragrance Oils)
- **Affected Rows:** 105 rows in `catalogue.csv` with `line=fragrance oil` and blank `notes` (e.g., `CAT-0119` Akoya Gissah, `CAT-0122` Amber Oudh Rasasi QI, `CAT-0125` Ameer Al Oudh ME, `CAT-0127` Aqua Di Gio AM, `CAT-0135` Asad By Lattafa).
- **Evidence:** In live `/api/products`, all 404 products have non-empty descriptions containing specific scent notes (e.g., `AKOYA GISSAH` claims `"rose, jasmine and a clean musk finish"`, `ASAD by lattafa` claims `"pineapple, birch and soft musk"`), whereas `catalogue.csv` leaves `notes` empty for those 105 items.
- **Recommended Action:** Owner to either verify and add the true scent notes for those 105 rows into `catalogue.csv` / product records, or replace unconfirmed note assertions on live descriptions with confirmed attributes only (oil name, alcohol-free concentrate status, 100g–10kg pack sizes).

---

### 6. [HIGH] Sub-Locality Wording (`Mannadi` / `George Town` / `Moore Street`) Still Live Across Storefront & SSR HTML
- **Affected Files & URLs:**
  - `storefront/api/meta.js:516, 518` (`buildProductBodyHtml` outputs `'Available at Arees Perfumes, Mannadi, Chennai'` and `'Available for retail and wholesale from Arees Perfumes in Mannadi, Chennai.'` on **every product page**) and `meta.js:601` (`buildBrandBodyHtml` embeds `BUSINESS.address` on `/brand/*`)
  - `storefront/src/pages/ProductDetail.jsx:1018` (`Boutique Origin: George Town, Chennai - 600001, Tamil Nadu`)
  - `storefront/src/pages/Wholesale.jsx:82` (`Dispatch from Mannadi, George Town`)
  - `storefront/src/pages/HikmaExports.jsx:95` (`visit to the Moore Street office`)
  - `storefront/src/data/content.js:342, 351, 381, 820, 824, 863, 901` (`ABOUT`, `SOUTH_INDIA`)
  - `storefront/src/data/legal.js:9, 141` (`/privacy-policy`, `/shipping-returns`)
  - `storefront/src/utils/seo.js:840-844, 991-993, 1113` and `storefront/index.html:98, 169` (also covered in `FP-2026-12-06-001`)
- **Impact:** Directly violates `seo/rules.md` line 25 (*"Public-facing SEO and Business Profile copy must refer to Chennai only — do not include 'Moore Street, Mannadi' in descriptions, posts or page copy"*). Note `meta.js` product SSR body and `ProductDetail.jsx:1018` and `Wholesale.jsx:82` and `HikmaExports.jsx:95` were not fully covered by `FP-2026-12-06-001`.
- **Recommended Action:** Prepare a unified Chennai-only copy patch across `meta.js`, `ProductDetail.jsx`, `Wholesale.jsx`, `HikmaExports.jsx`, `content.js`, `legal.js`, `seo.js`, and `index.html` (while preserving structured `PostalAddress` in Schema.org only if owner confirms — per `FP-2026-12-06-001`).

---

### 7. [HIGH] Category & Brand Hub Completeness, Missing Category Mapping, and SSR Crawl Depth
- **Affected URLs & Files:**
  - `https://www.areesperfumes.in/brand/arees-luxury` (4 products: `hawas-luxury`, `oudh-luxury`, `top-fort-black-orchid-luxury`, `white-orchid-aqua-luxury`)
  - `https://www.areesperfumes.in/categories` (`storefront/src/pages/Categories.jsx:46`)
  - `https://www.areesperfumes.in/categories/fragrance-oils` (290 products; GSC "Discovered – currently not indexed" per `FP-2026-12-06-009`)
  - Legacy aliases `/categories/1`, `/categories/10`, `/categories/3`, `/categories/Roll%20on` (`storefront/api/meta.js:1019-1050` — prepared 301 map pending deploy per `FP-2026-12-06-014`)
  - `storefront/api/meta.js:428, 535, 584`
- **Evidence:**
  1. **Empty collections verified compliant:** Live checks confirmed `/categories/fancy-attar-bottles`, `/categories/roll-on-bottle-caps`, `/categories/spray-bottle-pumps`, and `/brand/arees-12ml` all return `robots: noindex,follow` and are excluded from `sitemap.xml` (7 categories and 4 brands listed).
  2. **UX/Internal link leak on `/categories`:** `meta.js:436` filters out `product_count === 0` categories from SSR links, but `Categories.jsx:46` renders all 10 categories including the 3 empty ones (`Fancy Bottle`, `Caps for Roll on bottles`, `Pump & Cap for spray bottles`), sending users to empty pages.
  3. **Missing Category on `Arees Luxury`:** All 4 `Arees Luxury` products have `category_id: null` and `category_name: null`, so they lack a category breadcrumb on PDP, lack `Product.category` in JSON-LD, and do not appear in any `/categories/*` hub.
  4. **SSR Product Link Cap (24 links):** `buildCategoryBodyHtml` (`meta.js:535`) and `buildBrandBodyHtml` (`meta.js:584`) slice product links to 24, leaving ~266 Fragrance Oils and ~58 Roll-On Attars unlinked in raw SSR HTML of category hubs (relying on `sitemap.xml` + JS pagination).
  5. **Internal Brand Links on `/brands` vs `BRAND_COPY`:** `sitemap.xml` emits `/brand/arees`, `/brand/bakhoor`, `/brand/arees-luxury`, `/brand/dahab`. `buildCategoryBodyHtml` (`meta.js:569`) links only 24 products; adding crawlable pagination or subcategory/family links (`?family=` or grouped lists) improves discovery for the 290 fragrance oils.
- **Recommended Action:**
  - Filter `Number(cat.product_count) > 0` in `Categories.jsx` (or populate those 3 packaging categories if stock exists).
  - Assign `Arees Luxury` products to an appropriate category (e.g., `Roll on Attars` or a dedicated `Luxury Attars` category if owner approves).
  - Deploy already-prepared `meta.js` legacy 301 redirects (`FP-2026-12-06-014`) and `/categories/fragrance-oils` answer-first block (`FP-2026-12-06-009`) after owner approval.

---

### 8. [MEDIUM] Designer-Named Product URLs (Flagged Only — Never Expand)
- **Evidence:**
  - `audit-data.json` flagged 23 URLs; a full regex audit of all **404** product URLs in live `sitemap.xml` identified **98 URLs** containing third-party brand/fragrance cues (e.g., `/product/cr7`, `/product/cr7-2`, `/product/ysl`, `/product/ysl-homme-eu`, `/product/tom-ford-tobacco-vanilla`, `/product/tom-ford-black-orchid`, `/product/ombre-nomade-louis-vuitton`, `/product/blu-de-chanel-am`, `/product/creed-avantis-am`, `/product/creed-silver`, `/product/dior-sauvage-am`, `/product/dior-j-dore`, `/product/gucci-floral`, `/product/gucci-bloom`, `/product/ck-one-by-calvin-klein`, `/product/invictus-paco-rabanne`, `/product/1-million-pacco-rabanne`, `/product/asad-by-lattafa`, `/product/armaf-odyssey-homme-white-edition`, `/product/afnan-9am`, `/product/top-fort-black-orchid-luxury`, `/product/abidas`, `/product/lacoste`, `/product/liril`, `/product/dove`, `/product/fogg-black`, etc.).
- **Rule Alignment (`seo/rules.md` line 20):** *"Third-party brand names: NO. Do not treat designer-named oils as genuine third-party products and do not target those brand/product names... Existing live URLs using designer names must be flagged for review, never expanded."*
- **Recommended Action:** Present the full 98-URL list to the owner for trademark/catalogue review. Do **not** optimize titles/descriptions/anchors for these brand names, do **not** add "inspired by" or "dupe" copy, and do **not** delete or redirect any URL without an owner-approved redirect plan.

---

### 9. [MEDIUM] Wholesale & Export Funnel Priorities (`/wholesale`, `/hikma-exports`, `/retail`)
- **Confirmed Markets & Positioning:** `/wholesale` and `/hikma-exports` accurately list confirmed destinations (**India, South India, Singapore, Malaysia, UAE, Sri Lanka, Saudi Arabia, Maldives**), confirmed MOQs (`100 g` loose oils, `6+` pieces branded Arees/Dahab packs), GST/IEC availability, and quotation-based lead times/shipping terms without inventing certifications or lead times.
- **Gaps Found:**
  1. **Wholesale Desk Hours Unconfirmed (`09:00–21:30` vs GBP `10:00–20:00`):** `WHOLESALE_CONTACT.hours` (`content.js:61`) and `buildHikmaExportsSchema` / `buildWholesaleServiceSchema` (`seo.js:437-438, 504-505`) publish `09:00–21:30`, which conflicts with owner-confirmed GBP hours (`Mon–Sat 10:00–20:00`, `seo/rules.md` line 27; also noted in `FP-2026-12-06-008`). Needs owner confirmation.
  2. **Weak Funnel Links from Product & Category Pages to Export Markets:** `ProductDetail.jsx:773-776` links to `/wholesale` (`Send this selection to our trade desk`), and `CategoryProducts.jsx:141-146` links to `/wholesale` and `/hikma-exports` ONLY when `slug === '1' || slug === '10'` — wait: because `CategoryProducts` receives canonical slugs (`roll-on-attars`, `fragrance-oils`) from links, `slug === '1' || slug === '10'` **NEVER matches on canonical category URLs**! Look at `CategoryProducts.jsx:141`:
     `{(slug === '1' || slug === '10') && (...)}` — this is a **bug**! `buildCategoryBodyHtml` (`meta.js:542`) checks `['roll-on-attars', 'fragrance-oils'].includes(normalizeCategorySlug(slug))`, whereas `CategoryProducts.jsx:141` and `seo.js:877` check `slug === '1' || slug === '10'` (except `seo.js:877` checks `canonicalSlug === '1' || canonicalSlug === '10'`, which is ALREADY normalized to `'roll-on-attars'` / `'fragrance-oils'` so `isWholesaleCategory` in `seo.js:877` is ALSO always `false`!!).
     **Double Bug Verified (`CategoryProducts.jsx:141` & `seo.js:877`):** Because `normalizeCategorySlug('1') === 'roll-on-attars'` and `normalizeCategorySlug('10') === 'fragrance-oils'`, `canonicalSlug === '1' || canonicalSlug === '10'` in `seo.js:877` ALWAYS evaluates to `false`! Thus:
     - `seo.js:838-845` (`lowerSlug === '10'` / `'1'`) is dead code (overridden by `categoryContent.js` anyway, except `isWholesaleCategory` at line 877)!
     - Because `isWholesaleCategory` is `false`, `seo.js:879` appends `"Prices from ₹..."` to `/categories/roll-on-attars` and `/categories/fragrance-oils` even though line 874 explicitly says *"The two wholesale category pages (ids 1 and 10) quote on request instead"*!
     - `CategoryProducts.jsx:141` fails to render the `"Buying in bulk? Request wholesale pricing or explore export support"` CTA on `/categories/roll-on-attars` and `/categories/fragrance-oils`!
  3. **`/retail` vs `/shop` Intent Overlap:** Both pages have ~94–95 raw SSR words (`audit-data.json`) and share nearly identical `simplePages` SSR templates (`meta.js:376-413`). Differentiate `/retail` around personal-use attars/roll-ons (single-piece MRP, Tamil/South Indian traditional wear, gifting, India courier delivery) vs `/shop` (full filterable storefront catalog).

---

### 10. [MEDIUM] Image, Alt Text & LCP Hygiene
- **Evidence:**
  - All 404 live products have valid Cloudinary image URLs (0 missing/broken images in `/api/products`).
  - Main PDP image (`ProductDetail.jsx:700-708`) is eager-loaded with `srcSet`, `width={900}`, `height={1125}`, and `meta.js:858-865` injects `<link rel="preload" as="image">` matching the exact `900w` `srcset`.
  - **Gaps:**
    - `ProductDetail.jsx:707` and `ProductGrid` / `ProductCard.jsx:154` use lowercase `fetchpriority="high"` in React JSX (React 18 warns on lowercase `fetchpriority` or drops it depending on version, whereas `CategoryProducts.jsx:134` uses `fetchPriority="high"`).
    - Image `alt` text on PDPs (`ProductDetail.jsx:646`: `"{name} - {brand} - {category} - Arees Perfumes"`) and cards (`ProductCard.jsx:150`: `"{name} | {brand}"`) lacks pack size (`6ml` / `8ml` / `50g`) and omits descriptive bottle/product context; `CategoryProducts.jsx:132` hero image uses `alt=""` with `aria-hidden="true"`.
    - `ProductDetail.jsx` TTFB in `audit-data.json` was `1547ms` on `/product/sumaiya` (API + related fetch + shell fetch in `meta.js`).

---

### 11. [MEDIUM] Merchant Center Readiness Checklist
- **What Passes:**
  - Policy pages `/shipping-returns`, `/terms`, `/privacy-policy` return HTTP 200 (`noindex,follow`) and clearly state INR currency, advance UPI payment, 23-day return policy (matching `MerchantReturnPolicy` in `seo.js:595-601`), and international courier-pickup terms.
  - All `Offer` objects include `priceCurrency: "INR"`, `itemCondition: "https://schema.org/NewCondition"`, `seller`, and `hasMerchantReturnPolicy`.
- **Blockers Before Any Feed Submission:**
  1. Resolve `price: 0` on `marikolundu-arees` (`CAT-0275`).
  2. Resolve `is_default: true` on max bulk packs (391/401 products) + SSR `AggregateOffer` vs client `Offer` mismatch + `hasVariant` missing `?variant=` URLs (`ProductDetail.jsx` / `seo.js`).
  3. Do not declare `InStock` when `stock=MISSING` (confirm true inventory feed status first).
  4. Resolve duplicate SKUs (`sumaiya-2`, `sports-polo-2`, `musk-tahara-liquid` / `-2`).
  5. Add `shippingDetails` (`OfferShippingDetails`) or clear flat/weight-based shipping rate rules if Merchant Center is enabled — currently shipping is `"shown at checkout or communicated before dispatch"`, which is insufficient for automated Merchant Center shipping validation without account-level carrier/rate rules.
  6. Exclude packaging-bulk-only or designer-named items per Merchant Center trademark & multi-pack policies.

---

## Summary Action Table (Owner-Approval Required for All Code/Live Changes)

| Priority | Item | Scope / Files | Owner Decision Needed |
|---|---|---|---|
| **P0 (Critical)** | Fix `price: 0` fallback in `buildProductSchema` & confirm `CAT-0275` (`marikolundu-arees`) | `storefront/src/utils/seo.js:635-642`, DB | Confirm price or deactivate `CAT-0275` |
| **P0 (Critical)** | Deduplicate `sumaiya-2`, `sports-polo-2`, `musk-tahara-liquid` / `-2` & reconcile 19 names | DB + approved 301 plan | Confirm canonical URLs & Musk Tahara price (`₹525` vs `₹600`) |
| **P0 (Critical)** | Align default variant (`smallest pack`), SSR vs client JSON-LD, and `?variant=` URLs | `seo.js`, `meta.js`, `ProductDetail.jsx`, DB | Approve schema/default-variant alignment |
| **P1 (High)** | Gate `alcohol-free` & `InStock` strictly to confirmed `catalogue.csv`/inventory truth | `seo.js`, `meta.js`, `stock.js`, `ProductDetail.jsx` | Confirm stock policy & 32 unconfirmed rows |
| **P1 (High)** | Reconcile 105 fragrance oils with blank `notes` in `catalogue.csv` | `catalogue.csv` / DB descriptions | Supply true notes or remove unconfirmed notes |
| **P1 (High)** | Remove remaining `Mannadi`/`George Town`/`Moore Street` wording on PDP/B2B/SSR | `meta.js`, `ProductDetail.jsx`, `Wholesale.jsx`, `HikmaExports.jsx`, `content.js`, `legal.js` | Approve unified Chennai-only copy batch |
| **P1 (High)** | Fix `canonicalSlug === '1' || '10'` dead-code bug on wholesale category hubs | `storefront/src/utils/seo.js:877`, `CategoryProducts.jsx:141` | Approve code fix (`roll-on-attars` / `fragrance-oils`) |
| **P2 (Medium)** | Review 98 designer-named product URLs in `sitemap.xml` | `sitemap.xml` / DB | Owner trademark review (do not expand) |
| **P2 (Medium)** | Assign category to 4 `Arees Luxury` items; hide empty categories in `Categories.jsx` | DB + `Categories.jsx` | Confirm category for Luxury 12ml |
| **P2 (Medium)** | Confirm wholesale desk hours (`09:00–21:30` vs GBP `10:00–20:00`) & Merchant Center shipping | `content.js`, `seo.js`, Merchant Center | Owner confirmation of hours & shipping rules |
