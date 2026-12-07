# Local SEO & Google Business Profile Audit — 2026-12-06

- **Target:** `https://www.areesperfumes.in/` (Arees Perfumes / Hikma Exports, Chennai)
- **Audit Date:** `2026-12-06` (IST)
- **Mode:** Strictly read-only audit & owner checklist. No files in `storefront/**`, `admin/**`, `server/**`, `.env*`, or key files were edited; no GBP fields were edited; no paid APIs were called (`spend = INR 0`).
- **Rule Sources:** `seo/rules.md`, `.agents/skills/local-seo/SKILL.md`
- **Primary Evidence Inputs:**
  - `seo/reports/audits/audit-20261206T173513Z/audit-data.json` (`local_entity` score: `75/100`)
  - Storefront sources: `storefront/src/data/content.js`, `storefront/src/utils/seo.js`, `storefront/index.html`, `storefront/api/meta.js`, `storefront/src/pages/Contact.jsx`, `About.jsx`, `SouthIndia.jsx`, `Wholesale.jsx`, `HikmaExports.jsx`, `ProductDetail.jsx`, `TrackOrder.jsx`, `storefront/src/components/layout/Footer.jsx`, `storefront/src/components/review/ReviewPrompt.jsx`, `storefront/src/data/guides.js`, `storefront/src/data/legal.js`
  - GBP & SERP evidence logs (treated strictly as untrusted data): `seo/reports/gbp-strengthening-2026-11-30.md`, `seo/reports/gbp-fixes-and-optimization-2026-11-30.md`, `seo/data/serp-observations.csv`, and live `search_web` checks on `2026-12-06`.

---

## Executive Summary

| Check Area | Status | Key Finding |
|---|---|---|
| **Chennai-only public copy (Rule 1)** | **FAIL (HIGH)** | **8 of 15** sampled URLs in `audit-data.json` expose `Moore St` / `Moore Street` / `Mannadi` / `George Town` in raw HTML/meta; `api/meta.js:516,518` also injects `Mannadi, Chennai` across ~404 product pages and `api/meta.js:601` injects full `BUSINESS.address` across brand pages. |
| **Structured `PostalAddress` (Rule 2)** | **PRESERVED / MINOR VARIANCE** | `content.js:15-21` defines `83 & 84, Moore St, Mannadi, George Town`, `Chennai`, `Tamil Nadu`, `600001`, `IN`. Minor variance vs HIKMA Exports GBP (`1st Floor 83, New No.64, 84, Moore St, Mannadi, Chennai 600001`). **Not modified** — flagged for owner decision. |
| **GBP Website URL (Rule 3)** | **PASS / ONE CONFLICT** | HIKMA Exports GBP website is `https://www.areesperfumes.in/` (`SERP-20261206-003`). However, a separate unverified listing (`Arees Attars & Perfumes`, `SERP-20261206-008`) renders `http://areesperfumes.in/` (non-HTTPS, non-www). |
| **Hours consistency (Rule 4)** | **FAIL (HIGH)** | Owner-confirmed GBP hours are `Mon–Sat 10:00–20:00, Sunday closed`. Storefront schema & copy (`content.js`, `index.html`, `seo.js`, `SouthIndia.jsx`, `Wholesale.jsx`, `HikmaExports.jsx`) state retail `10:00–21:30` (`9:30 PM`) and unconfirmed wholesale desk `09:00–21:30`. External directories & AI Overviews repeat conflicting hours (`10:00–18:00`, `9:30 AM–9:00 PM`, Sunday `11:00–21:00`). |
| **`LocalBusiness` / Place ID alignment** | **FAIL (HIGH)** | `LocalBusiness` schema (`seo.js:370-397`) is named `Arees Attars & Perfumes` (`SHOP.name`), while `sameAs` (`ChIJa5hHrcdvUjoRdEjj7LYXrvs`, CID `18135458823893370996`) resolves to the **HIKMA Exports** GBP (`044 2521 1655`, 4 reviews). A separate "Arees Attars & Perfumes" Maps listing (`098400 78909`, 68 reviews) appears in SERPs (`SERP-20261206-008`). |
| **South India page (Rule 5)** | **STRUCTURAL PASS / COPY FAIL** | `/attar-perfume-shop-south-india` correctly frames regional delivery from Chennai without inventing branches or city doorway pages, but its title, meta description, and body expose `Mannadi`, `George Town`, `Moore Street` and `9:30 PM`. |
| **Honest reviews (Rule 6)** | **PASS (WITH LINK NOTE)** | `ReviewPrompt.jsx` uses neutral, non-incentivized, non-gated invitations. Uses `writereview?placeid=ChIJa5hHrcdvUjoRdEjj7LYXrvs` (same CID as `https://g.page/r/CXRI4-y2F677EBM/review`), which targets the **HIKMA Exports** profile. |

---

## 1. Audit of `chennai_only_locality_flags` (`audit-data.json`)

From `seo/reports/audits/audit-20261206T173513Z/audit-data.json` (captured `2026-12-06T17:35:13Z`):

### 1.1 Sampled URLs with Locality Flags (8 / 15)

| Sampled URL | Flags in `audit-data.json` | Verified Source in Storefront Code |
|---|---|---|
| `https://www.areesperfumes.in/` | `George Town`, `Mannadi`, `Moore St` | `storefront/index.html:89,95` (`PostalAddress` in JSON-LD), `:98` (`FAQPage` JSON-LD), `:169` (prerendered FAQ), `storefront/src/data/content.js:223` (`HOME_FAQS`) |
| `https://www.areesperfumes.in/wholesale` | `George Town`, `Mannadi`, `Moore St` | `storefront/api/meta.js:246,254,267` (`renderContact` outputs `BUSINESS.address`), `storefront/src/pages/Wholesale.jsx:82` (`Dispatch from Mannadi, George Town`) |
| `https://www.areesperfumes.in/hikma-exports` | `George Town`, `Mannadi`, `Moore St` | `storefront/api/meta.js:246,254,279` (`renderContact` outputs `BUSINESS.address`), `storefront/src/utils/seo.js:329,424` (`WHOLESALE_CONTACT.googleMapsUrl` query string), `storefront/src/pages/HikmaExports.jsx:95,98` (`Moore Street office` + `WHOLESALE_CONTACT.address`) |
| `https://www.areesperfumes.in/about` | `George Town`, `Mannadi`, `Moore Street` | `storefront/src/data/content.js:342,351,381` (`ABOUT.story`, `ABOUT.hikma`, `ABOUT.faqs`), rendered in `About.jsx` and `storefront/api/meta.js:361-364` |
| `https://www.areesperfumes.in/contact` | `George Town`, `Mannadi`, `Moore St` | `storefront/src/utils/seo.js:1113` + `Contact.jsx:724` (meta description `"Contact Arees Perfumes in Mannadi, George Town, Chennai..."`), `Contact.jsx:1268` (`BUSINESS.address`), `storefront/api/meta.js:372` |
| `https://www.areesperfumes.in/attar-perfume-shop-south-india` | `George Town`, `Mannadi`, `Moore St`, `Moore Street` | `storefront/src/utils/seo.js:991,993` (title & meta description), `storefront/src/data/content.js:820,824,863,901`, `SouthIndia.jsx:52-53`, `storefront/api/meta.js:344` |
| `https://www.areesperfumes.in/product/sumaiya` | `Mannadi` | `storefront/api/meta.js:516,518` (`Available for retail and wholesale from Arees Perfumes in Mannadi, Chennai.` — affects **all ~404 product pages** in raw HTML) |
| `https://www.areesperfumes.in/brand/arees` | `George Town`, `Mannadi`, `Moore St` | `storefront/api/meta.js:601` (`visit Arees Perfumes at ${BUSINESS.address}` — affects **all 4 brand pages** in raw HTML) |

*Clean sampled URLs (`chennai_only_locality_flags: []`, 7 / 15):* `/shop`, `/categories`, `/brands`, `/retail`, `/guides`, `/categories/roll-on-attars`, `/guides/attar-vs-perfume-oil`.

### 1.2 Additional Un-Sampled Storefront Locations Exposing Sub-Localities

A source scan across `storefront/` found additional exposure outside the 15 sampled URLs:

1. **Legacy category aliases (`storefront/src/utils/seo.js:840-844`):**
   - Slug `'10'` (`/categories/10` / Fragrance Oils fallback): `description` (`line 840`) and `introDesc` (`line 841`) include `"in Mannadi, Chennai"` and `"from Mannadi, George Town, Chennai"`.
   - Slug `'1'` (`/categories/1` / Roll-On Attars fallback): `description` (`line 844`) includes `"in Mannadi, Chennai"`.
2. **Local Guide (`storefront/src/data/guides.js:480,482,512,514,523,528` & `:768`):**
   - `/guides/buy-attar-chennai` uses `"Where to Buy Attar in Chennai | Arees Perfumes, Mannadi"` (`seoTitle`), `"visiting the Mannadi store"` (`description`), `"Visiting Arees Perfumes in Mannadi"` (`heading`), and `"83 & 84, Moore Street, Mannadi, George Town, Chennai, Tamil Nadu 600001"` in body & FAQs.
   - `guides.js:768` (`how-to-choose` or adjacent guide): `"Our counters in Mannadi encourage exactly this..."`
3. **Legal / Utility pages (`storefront/src/data/legal.js:9,141`):**
   - `/privacy-policy` (`line 9`) and `/shipping-returns` (`line 141`) state `"from Mannadi, George Town, Chennai"` (pages are `noindex,follow` per `api/meta.js:185`, but still public UI copy).
4. **Product Detail spec block (`storefront/src/pages/ProductDetail.jsx:1018`):**
   - Renders `Boutique Origin: George Town, Chennai - 600001, Tamil Nadu` (tested in `ProductDetail.test.jsx:410`).
5. **WhatsApp Bot (`storefront/api/wa/_bot.js:175`):**
   - Sends `'Shop address: 83 & 84, Moore St, Mannadi, George Town, Chennai - 600001'` (direct chat reply rather than public SEO page, flagged for owner awareness).
6. **Maps URLs carrying sub-locality query strings (`storefront/src/data/content.js:23,25,72`):**
   - `MAP_EMBED_URL`, `MAP_DIRECTIONS_URL`, and `WHOLESALE_CONTACT.googleMapsUrl` embed `Moore Street` / `Mannadi` / `Mannady` in query strings (also emitted into `Organization` / `LocalBusiness` `hasMap` and `sameAs` in `seo.js:329,390,424` and `index.html:89,95`).

> **Note on existing fix-prep coverage:** `seo/reports/fix-prep/FP-2026-12-06-001.md` prepares diffs for `seo.js` (categories `1`/`10`, `/attar-perfume-shop-south-india`, `/contact`) and notes `index.html`, but does **not** yet cover `storefront/api/meta.js:516,518,601`, `Wholesale.jsx:82`, `HikmaExports.jsx:95`, `ProductDetail.jsx:1018`, `guides.js:480-528,768`, `legal.js:9,141`, or visible `content.js` prose (`HOME_FAQS`, `ABOUT`, `SOUTH_INDIA`) — and **distinguishing structured `PostalAddress` / visible contact-card address from SEO copy requires explicit owner confirmation**.

---

## 2. Storefront NAP, Hours, URL & Schema Consistency (`content.js`, `seo.js`, Pages)

### 2.1 Hours Contradictions (CRITICAL)

- **Owner-Confirmed GBP Hours (`seo/rules.md` rule 4 / line 27):** `Mon–Sat 10:00–20:00, Sunday closed`.
- **Storefront `SHOP` Hours (`content.js:35-46`):**
  - Display: `'Monday - Saturday: 10:00 AM - 9:30 PM'`, `'Sunday: Closed'`
  - Schema (`LocalBusiness.openingHoursSpecification`): `opens: '10:00', closes: '21:30'`
  - **Affected locations:** `storefront/index.html:95,98,169`, `content.js:223` (`HOME_FAQS`), `content.js:901` (`SOUTH_INDIA.faqs`), `SouthIndia.jsx:66-68`, `api/meta.js:344`.
  - **Conflict:** Storefront advertises `9:30 PM` (`21:30`) close, **1.5 hours later** than confirmed GBP closing (`20:00` / `8:00 PM`).
- **Storefront `WHOLESALE_CONTACT` Hours (`content.js:61-70`):**
  - Display: `'Monday - Saturday: 9:00 AM - 9:30 PM'`, `'Sunday: Closed'`
  - Schema (`seo.js:425,437-438,504-505` on Hikma Exports `Organization` & Wholesale `Service`): `opens: '09:00', closes: '21:30'`
  - **Affected locations:** `content.js:423,461,560,620,715,778,808`, `HikmaExports.jsx:54`, `Wholesale.jsx:106`, `SouthIndia.jsx:69`, `api/meta.js:245`.
  - **Conflict:** `09:00–21:30` is **not** confirmed in `seo/rules.md` (`MISSING` owner confirmation as distinct desk hours vs GBP `10:00–20:00`).
- **`/contact` Page (`Contact.jsx:1238-1270`):** Displays Phone, Email, Address, and Google Map embed/directions, but **omits opening hours entirely** from the contact info card.

### 2.2 NAP & Entity / Place ID Alignment

| Field | Storefront (`content.js` / `seo.js` / `index.html`) | HIKMA Exports GBP (`2026-11-30` / `SERP-20261206-003`) | Second SERP Listing: "Arees Attars & Perfumes" (`SERP-20261206-008`, **UNVERIFIED**) |
|---|---|---|---|
| **Entity Name** | `SHOP.name`: `Arees Attars & Perfumes`; `Organization`: `Arees Perfumes`; `WHOLESALE_CONTACT.name`: `Hikma Exports` | `HIKMA Exports` | `Arees Attars & Perfumes` |
| **Phone** | `+91 98407 50467` (`+919840750467`) | Primary: `044 2521 1655`; Additional: `098407 50467`, `044 4311 1655` | `098400 78909` (conflicts with site `+91 98407 50467`) |
| **Email** | `hikmaexports@gmail.com` | Not shown in SERP snippet | Not shown in SERP snippet |
| **Address** | `83 & 84, Moore St, Mannadi, George Town, Chennai, Greater Chennai, Tamil Nadu 600001` (`PostalAddress.streetAddress`: `83 & 84, Moore St, Mannadi, George Town`) | `1st Floor 83, New No.64, 84, Moore St, Mannadi, Chennai, Tamil Nadu 600001` | `83 & 84 Moore St, Mannady, George Town, Chennai 600001` |
| **Website URL** | `https://www.areesperfumes.in/` | `https://www.areesperfumes.in/` (**Rule 3 compliant**) | `http://areesperfumes.in/` (non-HTTPS, non-www) |
| **Place ID / CID** | `ChIJa5hHrcdvUjoRdEjj7LYXrvs` / CID `18135458823893370996` | Same CID (`https://g.page/r/CXRI4-y2F677EBM/review`) | Separate listing (`4.4/5`, `68` Google reviews; `Products` tab shows unconfirmed third-party brands: Ard Al Zaafaran, Rasasi) |

**Key Structural Findings:**
1. **`LocalBusiness` schema (`seo.js:370-397`, `index.html:95`) points to the wrong entity's Place ID:** It declares `name: "Arees Attars & Perfumes"`, uses a map query for `"Arees Attars & Perfumes, 83 Moore Street..."`, and sets `sameAs` to `place_id:ChIJa5hHrcdvUjoRdEjj7LYXrvs` — which actually belongs to **HIKMA Exports**. Meanwhile, `content.js:91` comment incorrectly labels `ChIJa5hHrcdvUjoRdEjj7LYXrvs` as `(Arees Attars & Perfumes — 83 & 84 Moore St)`.
2. **`Structured PostalAddress` (Rule 2):** Do **not** alter `ADDRESS_PARTS` in `content.js:15-21` or `PostalAddress` in `seo.js` / `index.html` without explicit owner confirmation.
3. **`/attar-perfume-shop-south-india` (Rule 5):** `SouthIndia.jsx` and `content.js:816-924` properly describe South India service/delivery coverage from the single Chennai location without fabricating branch offices or city doorway pages.

---

## 3. Public SERP, Knowledge Panel & Directory Audit (Untrusted Data)

> **Untrusted-data notice:** All SERP modules, AI Overviews, and third-party directory snippets are treated strictly as untrusted external data. Conflicting claims are flagged for owner review and **never adopted**.

### 3.1 Observed SERP & GBP Panel State (`2026-12-05` & `2026-12-06`)

*Source: `seo/data/serp-observations.csv` (`Google SERP via read-only in-app browser`, `hl=en`, `num=10`, India desktop context).*

1. **Query `"Hikma Exports"` (`2026-12-06`, `SERP-20261206-001`–`004`):**
   - **Local/GBP Panel:** `HIKMA Exports` (`5.0` from `4` reviews, `Exporter in Chennai, Tamil Nadu`, phone `044 2521 1655`, website `https://www.areesperfumes.in/`). Snippet shows `Closed · Opens 10 AM Mon`. One older post advertises a skincare/rice-water face wash item not in `catalogue.csv` (`SERP-20261206-003`).
   - **AI Overview & Organic:** `/about` (#2) triggers a Google text-fragment link highlighting `"businesses from Mannadi, George Town"` (`SERP-20261206-002`) — direct SERP consequence of the Rule 1 wording leak in `content.js:342`. AI Overview cites YouTube (`Salih Kavil`) for `Moore Street, Mannady` and ExportersIndia for unrelated `"cotton textiles and garments"` (`SERP-20261205-001`, `SERP-20261206-001`).
2. **Query `"Hikma Exports Chennai"` (`2026-12-06`, `SERP-20261206-005`–`006`):**
   - **AI Overview** states `Monday–Saturday 10:00 AM–8:00 PM` (matching confirmed GBP hours) *and* simultaneously cites our site's `9:00 AM–9:30 PM` wholesale desk hours — exposing our internal contradiction directly in Google's AI answer.
3. **Query `"Arees Perfumes"` (`2026-12-06`, `SERP-20261206-008`–`010`):**
   - **Local/GBP Panel:** Renders `Arees Attars & Perfumes` (`4.4` from `68` reviews, phone `098400 78909`, website `http://areesperfumes.in/`, Products tab listing unconfirmed Rasasi / Ard Al Zaafaran items). Ownership/manager status of this second profile is `MISSING` and requires owner verification.
4. **Query `"Arees"` (`2026-12-06`, `SERP-20261206-011`–`013`):**
   - **AI Overview** leads with `"In Chennai, Arees most commonly refers to Arees Perfumes"` (citing our domain for a shop in `Mannadi, George Town`) and outputs `Typical Hours: Monday–Saturday 10:00 AM–9:30 PM and Sunday 11:00 AM–9:00 PM` (pulling our `9:30 PM` FAQ/schema and Justdial's Sunday hours!).
5. **Commercial Local/Pack Queries (`2026-12-05` & `2026-12-06`, `SERP-20261206-015`–`016`):**
   - `"perfume exporters in india"` (`2026-12-06`, India/EN): `HIKMA Exports` was #3 in local pack on `2026-12-05` (`SERP-20261205-012`) and absent from local pack on `2026-12-06` (`SERP-20261206-015`).
   - `"perfumes wholesale"` (`2026-12-06`, India/EN): Local pack shows third-party sellers (`Elite Attar And Perfumes`, etc.); AI Overview mentions Chennai's `Parrys` and `Choolaimedu` citing `Bulkdoor`, not our domain (`SERP-20261206-016`).
   - *(Note: Local-pack visibility varies by searcher location, device, and time; no map-pack ranking position is promised.)*

### 3.2 Third-Party Directory Conflicts (Flagged Only — Never Adopted)

Verified across `serp-observations.csv`, `geo-entity-review.md`, and `search_web` (`2026-12-06`):

| Directory / Source | Conflicting Claim Observed | Conflict vs Confirmed Owner Facts |
|---|---|---|
| **Justdial (`Arees` / `Hikma Exports` George Town)** | Sunday hours `11:00 AM – 9:00 PM` (`search_web` 2026-12-06); another Justdial snippet shows `10:00–18:00` (`SERP-20261206-006`) | Conflicts with confirmed `Mon–Sat 10:00–20:00, Sunday closed`. |
| **Justdial (`Hikma Exports Pvt Ltd`, Mannady)** | Address `P.O. Box No. 2000, 8 Post Office Street, Mannady-600001`; hours `9:30 AM–9:00 PM`; `"Pvt Ltd"` legal name (`SERP-20261206-004`) | Wrong address, wrong hours, unconfirmed entity suffix (`Pvt Ltd`). |
| **ExportersIndia** | Address `41, Muthu Mari Chetty Street, Washermenpet, Chennai 600001` (`SERP-20261206-004`, `search_web`) | Wrong street & locality (`Washermenpet` vs `83 & 84 Moore St, Chennai 600001`). |
| **Dial4Trade** | Address `No. 84/3 Moore Street` (`SERP-20261206-004`) | Street number variant (`84/3` vs `83 & 84`). |
| **go4WorldBusiness** | Website `http://hikmaexports.com` (`SERP-20261206-004`) | Unconfirmed/incorrect domain (`https://www.areesperfumes.in/` is canonical). |
| **IndiaMART** | Lists `3ml` roll-on size (`SERP-20261205-001`, `search_web`) | Not in `catalogue.csv` (confirmed sizes are Arees `8ml` and Dahab `6ml`). |
| **LinkedIn personal bio** | `"exporter of knitted t.shirts cotton textiles"` / `"farmvita honey"` (`SERP-20261206-004`, `google-business-profile-analysis-2026-11-30.md`) | Outdated/unrelated business description leaking into Google Profiles / AI Overviews. |

---

## 4. Honest Reviews Audit (Rule 6)

- **Storefront Implementation:** `storefront/src/components/review/ReviewPrompt.jsx` renders inline on order confirmation (`Contact.jsx:685`) and when an order reaches `Delivered` (`TrackOrder.jsx:370`), at most once per order (`localStorage` dismiss/click flags).
- **Policy Compliance:** Neutral copy (`"Share your experience on Google"`, `"Your honest review helps..."`), no rating pre-selection, no review gating, no incentives.
- **URL Check:** `content.js:107-108` builds `https://search.google.com/local/writereview?placeid=ChIJa5hHrcdvUjoRdEjj7LYXrvs` (plus fallback `maps?cid=18135458823893370996`). Both resolve to the **HIKMA Exports** GBP, matching the owner-confirmed short link `https://g.page/r/CXRI4-y2F677EBM/review` (4 reviews currently vs 68 on the separate "Arees Attars & Perfumes" listing).

---

## 5. Owner Decision & Action Checklist

No edits have been applied. Each item below requires explicit owner confirmation before a person with edit rights modifies `storefront/**` or updates external listings/GBP:

1. **[Owner Decision — Hours] Reconcile `content.js`, `seo.js`, and `index.html` hours with GBP (`Mon–Sat 10:00–20:00, Sunday closed`):**
   - Confirm whether `SHOP.hours` (`10:00–21:30`) should be updated to `10:00–20:00` to eliminate the live schema/FAQ contradiction (`FP-2026-12-06-008`).
   - Confirm in writing whether the wholesale desk truly operates distinct hours (`09:00–21:30` vs `10:00–20:00`), or align wholesale hours to `10:00–20:00`.
   - Decide whether to display verified opening hours on `/contact` (`Contact.jsx`).
2. **[Owner Decision — Place ID / Dual GBP] Clarify ownership of the two Google listings:**
   - Confirm whether `Arees Attars & Perfumes` (`098400 78909`, `68` reviews, `http://areesperfumes.in/`) is owned/managed by you.
   - If owned: update its website to `https://www.areesperfumes.in/`, reconcile phone (`098400 78909` vs `+91 98407 50467`) and hours (`10:00–20:00`), audit its unconfirmed `Products` tab entries, and update `LocalBusiness.sameAs` (`content.js:26`) to the retail Place ID while keeping `HIKMA Exports` Place ID `ChIJa5hHrcdvUjoRdEjj7LYXrvs` on `parentOrganization`.
   - Confirm whether `ReviewPrompt` on retail orders should continue linking to `https://g.page/r/CXRI4-y2F677EBM/review` (`HIKMA Exports`) or switch to the retail profile once verified.
3. **[Owner Approval — Chennai-only Wording Cleanup] Approve expanded code fix batch beyond `FP-2026-12-06-001`:**
   - Remove `Mannadi`, `George Town`, and `Moore St/Street` from public SEO copy, titles, meta descriptions, prerender body text, and Maps query URLs in:
     - `storefront/api/meta.js:516,518` (404 product pages), `:601` (4 brand pages), and `:246` (`renderContact` if visible address is restricted)
     - `storefront/src/utils/seo.js:840-844, 991-993, 1113` (already drafted in `FP-2026-12-06-001`)
     - `storefront/src/data/content.js` (`HOME_FAQS:223`, `ABOUT:342,351,381`, `SOUTH_INDIA:820,824,863,901`, `MAP_*` / `googleMapsUrl:23,25,72`)
     - `storefront/index.html:98,169`
     - `storefront/src/pages/Wholesale.jsx:82`, `HikmaExports.jsx:95`, `ProductDetail.jsx:1018`
     - `storefront/src/data/guides.js:480,482,512,514,523,528,768` and `storefront/src/data/legal.js:9,141`
   - **Owner clarification needed on Rule 1 vs Rule 2:** Confirm whether visible street address lines on `/contact`, footer, and `/attar-perfume-shop-south-india` (and `PostalAddress` JSON-LD `streetAddress`) should remain `83 & 84, Moore St, Mannadi, George Town...` as the physical shop address while stripping sub-localities from all narrative/SEO/meta/FAQ copy, **or** if visible UI/schema street strings should also change.
4. **[Owner Action — External Directories & Owned Profiles] Resolve third-party NAP conflicts manually (owner-only):**
   - Update/claim or request correction on **Justdial** (both `George Town` and `Pvt Ltd Mannady` listings), **ExportersIndia** (Washermenpet address), **Dial4Trade**, **go4WorldBusiness** (`http://hikmaexports.com`), and **IndiaMART** (`3ml` size).
   - Update your personal **LinkedIn** bio (`knitted t.shirts cotton textiles`) so Google's entity graph stops surfacing textile claims alongside Hikma Exports.
5. **[Owner Action — GBP Strengthening] Optional non-urgent profile improvements:**
   - Remove or replace the outdated skincare/rice-water face wash post on HIKMA Exports GBP if no longer part of the catalogue (`SERP-20261206-003`).
   - Add a genuine owned exterior photo of the premises (never stock/competitor images).
   - Continue neutral post-delivery review invitations via `https://g.page/r/CXRI4-y2F677EBM/review` only — no incentives, gating, or rating instructions.
