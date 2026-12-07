DRAFT — not published

# Content Quality, Metadata, E-E-A-T & Editorial Briefs — 2026-12-06

**Status:** DRAFT — not published. Strictly read-only audit; no `storefront/**` files were edited, no new pages were created, and nothing was published or deployed.  
**Language:** English only (`seo/rules.md`).  
**Sources inspected:**  
- `seo/reports/audits/audit-20261206T173513Z/audit-data.json` (raw HTML crawl, 2026-12-06T17:35:13Z)  
- `seo/data/keyword-scout.csv` & `seo/data/page-plan.csv`  
- `tools/gsc/reports/gsc-2026-12-06-28d-query+page.csv` & `tools/gsc/reports/gsc-2026-12-06-90d-query+page.csv`  
- `seo/inputs/catalogue.csv` (401 rows from owner-supplied `Arees-Fragrance-Book.html`)  
- `storefront/src/data/content.js`, `storefront/src/data/guides.js`, `storefront/src/data/categoryContent.js`, `storefront/src/utils/seo.js`, `storefront/src/utils/brandDisplay.js`, `storefront/api/meta.js`, and `storefront/src/pages/*.jsx` (read-only verification)

---

## 1. Prioritized High-Impact English-Only Content Improvements (Top 3)

All three priorities update **existing URLs** (`new_or_update=update`) rather than creating doorway or city/keyword variation pages (`seo/rules.md` Rule 3).

| Priority | Target Existing URL(s) | Why It Matters Most Right Now | Primary Action |
|---|---|---|---|
| **1 (Wholesale / Export)** | `/hikma-exports` & `/wholesale` | `hikma exports` is split 4 ways in GSC 90d (`/` 8c/84i, `/hikma-exports` 2c/74i, `/wholesale` 3c/52i, `/about` 1c/24i); `/wholesale` ranks pos 13.40 on `perfumes wholesale` (2c/10i) and pos 10.20 on `attar wholesale in chennai` (0c/15i). Both raw HTML responses leak `Moore St / Mannadi / George Town` via `BUSINESS.address` and cite unconfirmed `9:00 AM–9:30 PM` hours. | Clarify entity vs commercial boundary (`/hikma-exports` = exporter & parent entity; `/wholesale` = domestic/B2B MOQs, bulk tiers & packaging), strip sub-locality strings in public copy, confirm hours with owner, and add first-hand packaging/export proof. |
| **2 (High-Impr / Low-CTR Rescue)** | `/guides/bakhoor-guide` | Earns **2,789 impressions / 8 clicks (0.29% CTR)** across 161 queries in GSC 90d — including `bakhoor` (0c/770i/pos 9.82), `bakhoor perfume` (1c/621i/pos 11.72), `bakhoor fragrance` (1c/142i/pos 11.00), `bakhoor meaning` (0c/56i/pos 9.64). `<title>` (`Bakhoor Perfume: Six Arees Scents and How to Use`, 48 chars) mismatches `<h1>` (`What Is Bakhoor? A Practical Guide to Arees Bakhoor`) and omits the brand suffix. | Align `<title>` with `"What Is Bakhoor?"` + brand, rewrite meta description without unverified `"benefits"` claims, remove unstocked `"bakhoor perfume spray / room freshener"` mentions, and keep `alcohol_free_confirmed=MISSING` strict for `Arees Bakhoor`. |
| **3 (Homepage & Bulk Discovery)** | `/` & `/categories/fragrance-oils` | Homepage H1 (`YOUR SCENT, YOUR SIGNATURE`) is generic with zero commercial/product terms; meta description is 163 chars (truncation risk); `HOME_FAQS` breaches Chennai-only wording (`Moore St, Mannadi, George Town`), claims `"Every attar, oud and fragrance oil we sell is 100% alcohol-free"`, and prints `10:00 AM - 9:30 PM` vs confirmed `10:00–20:00`. `/categories/fragrance-oils` remains *Discovered – currently not indexed* in GSC. | Replace `/` H1 with a factual Chennai attar/perfume/export headline, fix meta length & FAQ compliance, and strengthen `/categories/fragrance-oils` with non-designer bulk tier tables (`CAT-0298`, `CAT-0301`, `CAT-0314`, `CAT-0387`, `CAT-0287`) and internal links from `/` and `/wholesale`. |

---

## 2. On-Page Metadata, `<title>`, Meta Description & `<h1>` Audit

### 2.1 Sampled Page Matrix (Raw HTML from `audit-data.json` + Source Cross-Check)

| URL | Raw Title (Len) | Raw Meta Desc (Len) | Raw H1 (vs Rendered H1 if different) | Raw Words | Content / Rule Issues Observed |
|---|---|---|---|---:|---|
| `/` | `Arees Perfumes \| Attars, Bakhoor & Arabic Perfumes in Chennai` (61) | `Premium attars, bakhoor, oud and Arabic perfumes from Arees Perfumes — alcohol-free, delivered across India, with retail, wholesale and export supply from Chennai.` (163) | `YOUR SCENT, YOUR SIGNATURE` | 387 | **H1 generic/keyword-empty**; meta desc >160 chars; `HOME_FAQS` leaks `Moore St, Mannadi, George Town`, claims blanket `100% alcohol-free`, and prints `10:00 AM - 9:30 PM` vs GBP `10:00–20:00`. |
| `/wholesale` | `Perfume & Attar Wholesale in Chennai \| Hikma Exports` (52) | `Wholesale attars, oils and roll-ons from Chennai. Loose oils from 100 g, separate Arees and Dahab packs from 6 pieces, private label and written quotations.` (156) | `Perfume & Attar Wholesale in Chennai` | 1,647 | Raw contact block injects `Moore St, Mannadi, George Town` (`meta.js` `BUSINESS.address`); hours `9:00 AM - 9:30 PM` unconfirmed vs GBP `10:00–20:00`. |
| `/hikma-exports` | `Perfume Exporter in Chennai \| Hikma Exports & Hikma Perfumes` (60) | `Hikma Exports is the Chennai wholesale and export desk of Arees Perfumes and Dahab, supplying attars, fragrance oils, roll-ons, bakhoor and packaging.` (150) | `Hikma Exports: Perfume Wholesaler & Exporter in Chennai` | 1,452 | Raw contact block injects `Moore St, Mannadi, George Town`; hours `9:00 AM - 9:30 PM` unconfirmed; `hikma exports` impressions split with `/`, `/wholesale`, `/about`. |
| `/shop` | `Shop Premium Attars, Oud & Perfumes \| Arees Perfumes` (52) | `Shop premium attars, oud, perfumes and traditional fragrance oils from Arees Perfumes. Discover long-lasting, alcohol-free scents crafted in Chennai.` (149) | Raw: `Shop Attars, Oud & Fragrance Oils` / Rendered (`Shop.jsx`): `Find Your Signature Scent` | 95 | **Thin raw copy (95 words)**; **Raw vs Rendered H1 mismatch** (`Shop.jsx` renders generic slogan); overlaps `/retail`. |
| `/categories` | `All Fragrance Categories \| Arees Perfumes` (41) | `Explore all fragrance categories at Arees Perfumes. Discover pure attars, oud oils, musk, and traditional perfumes crafted with excellence in Chennai.` (150) | Raw: `Fragrance Categories` / Rendered (`Categories.jsx`): `All Categories` | 117 | Short title (41 chars); **thin raw copy (117 words)**; **Raw vs Rendered H1 mismatch**. |
| `/brands` | `Our Fragrance Brands \| Arees Perfumes` (37) | `Discover our exclusive collections of authentic luxury attars, perfumes, and oud oils crafted with heritage and excellence.` (123) | Raw: `Our Fragrance Brands` / Rendered (`Brands.jsx`): `Our Brands` | 96 | Short title (37 chars); **thin raw copy (96 words)**; **Raw vs Rendered H1 mismatch**. |
| `/retail` | `Retail Attars & Pure Perfume Oils \| Buy Online \| Arees Perfumes` (63) | `Discover pure retail attars and alcohol-free perfume oils from Arees Perfumes. Handcrafted roll-on attars, artisanal oud, musk, and floral blends delivered across India.` (169) | `Retail Attars & Pure Perfume Oils` | 94 | **Thin raw copy (94 words)**; meta desc **169 chars** (truncation); **intent overlap** with `/shop`. |
| `/about` | `About Arees Perfumes \| Hikma Exports Chennai` (44) | `Learn about Arees Perfumes, a Chennai fragrance brand under Hikma Exports, offering alcohol-free attars, oud and perfume oils for retail and wholesale.` (151) | `Arees Perfumes by Hikma Exports` | 416 | Short title (44 chars); body & FAQs contain `Moore Street, Mannadi, George Town`; unconfirmed `30 years of experience`; `ABOUT.relationship` missing from `meta.js` raw HTML. |
| `/contact` | `Contact Arees Perfumes \| Chennai` (32) | `Contact Arees Perfumes in Mannadi, George Town, Chennai for retail orders, wholesale enquiries and fragrance consultations.` (123) | `We'd Love to Hear From You` | 70 | **Thin raw copy (70 words)**; short title (32 chars); **generic H1**; meta description breaches Chennai-only rule (`Mannadi, George Town`). |
| `/attar-perfume-shop-south-india` | `Attar Shop in Chennai \| Mannadi, George Town \| Arees Perfumes` (61) | `Attar shop in Mannadi, George Town, Chennai for alcohol-free attars, oud, bakhoor and roll-on perfume oils. Retail and wholesale, delivered across South India.` (159) | `Attar Shop in Chennai & South India` | 524 | **Title & meta desc breach Chennai-only rule** (`Mannadi, George Town`); body & FAQs breach (`Moore Street, Mannadi, George Town`); unconfirmed `over 30 years`, `370+ Fragrance Collection`, blanket `100% Alcohol-Free Oils`. |
| `/guides` | `Attar, Perfume Oil & Wholesale Guides \| Arees Perfumes` (54) | `Practical guides to attars, perfume oils, storage, gifting, private label and wholesale fragrance buying from Arees Perfumes and Hikma Exports in Chennai.` (154) | `Attar, Perfume Oil & Wholesale Guides` | 512 | Clean structure and Chennai-only compliance. |
| `/guides/attar-vs-perfume-oil` | `Attar vs Perfume Oil: What Is the Difference? \| Arees` (53) | `A practical comparison of attar and perfume oil using confirmed Arees and Dahab facts: alcohol-free concentrates, formats and scent families.` (141) | `Attar vs Perfume Oil: What Is the Difference?` | 589 | Clean metadata/H1 alignment; sentence 1 (`every attar, oud and fragrance oil we sell is an alcohol-free concentrate`) should specify confirmed roll-ons & Arees Oils only. |
| `/categories/roll-on-attars` | `Roll-On Attars & Pocket Perfumes \| Alcohol-Free Oils \| Arees Perfumes` (69) | `Shop pocket-friendly roll-on attars and pure perfume oils from Arees and Dahab. Convenient rollerballs, travel-ready sizes, and intense fragrance oils.` (151) | `Roll on Attars` | 236 | **Title 69 chars** (truncation risk >60 chars); minor H1 casing (`Roll on Attars`). |
| `/brand/arees` | `Arees Perfumes \| Attars, Oud & Perfume Oils` (43) | `Discover Arees and Arees Perfumes: alcohol-free attars, musk, oud and concentrated fragrance oils crafted in Chennai. Retail and wholesale across India.` (152) | `Arees` | 130 | **Thin raw copy (130 words)**; 1-word `<h1>` (`Arees`); raw footer/section leaks `George Town, Mannadi, Moore St` via `BUSINESS.address`. |
| `/product/sumaiya` | `Sumaiya - Roll on Attars \| Dahab 6ml \| Arees Perfumes` (53) | `Sumaiya is a soft floral roll-on attar with rose, jasmine and a clean musk finish. — From ₹240 · in stock · alcohol-free · delivery across India` (144) | `Sumaiya` | 119 | **Breaches stock=MISSING rule** (`in stock` in meta desc + `In stock` in raw body) & **Chennai-only rule** (`Mannadi` in raw body); price `From ₹240` (6-pc pack) vs `catalogue.csv` single-piece MRP `₹40` should be clarified clearly as 6-piece pack price. |

### 2.2 Additional Source-Verified Metadata & Copy Issues Across `/guides/*`, `/categories/*`, and `/brand/*`

1. **`/guides/bakhoor-guide` (`storefront/src/data/guides.js` L542–656):**
   - `seoTitle` (`Bakhoor Perfume: Six Arees Scents and How to Use`, 48 chars) does **not** match `<h1>` (`What Is Bakhoor? A Practical Guide to Arees Bakhoor`), omits `"| Arees Perfumes"`, and misses `"Bakhoor Meaning"`.
   - Meta description says `"with benefits at home and events"` (risky under Rule 2); body L582–583 discusses `"bakhoor perfume sprays and electric room fresheners"` which do not exist in `catalogue.csv`.
2. **`/guides/buy-attar-chennai` (`guides.js` L478–535):**
   - `seoTitle` (`Where to Buy Attar in Chennai | Arees Perfumes, Mannadi`), `description`, `<h2>` (`Visiting Arees Perfumes in Mannadi`), body, and FAQs violate the **Chennai-only** rule (`Moore Street, Mannadi, George Town`).
   - Also overlaps with `/attar-perfume-shop-south-india` for `"attar shop in chennai"` local discovery.
3. **`/guides/roll-on-attar-guide` (`guides.js` L805):**
   - `seoTitle` is **73 chars** (`Roll-On Attar Guide: Choosing and Using 6ml & 8ml Attars | Arees Perfumes`), truncating in SERPs.
4. **`/guides/oud-perfume-guide` (`guides.js` L768):**
   - Mentions `"Our counters in Mannadi encourage exactly this"` (Chennai-only breach).
5. **`/guides/wholesale-attar-sourcing-guide-2027` (`guides.js` L975):**
   - FAQ states `"Can I order samples before a bulk order? Yes. Ask for samples..."`, directly contradicting `WHOLESALE.faqs` (`content.js` L773) which correctly warns that sample policy is not published (`MISSING`) and not to assume free samples.
6. **`/categories/bakhoor` (`categoryContent.js` L31, L50) & `/brand/arees-luxury` (`brandDisplay.js` L32):**
   - Both claim `"alcohol-free"` for `Arees Bakhoor` and `Arees Luxury`, whereas `catalogue.csv` marks `alcohol_free_confirmed=MISSING` for `CAT-0081..0084` (`Arees Luxury`) and `CAT-0085..0090` (`Arees Bakhoor`).
7. **`/categories/fancy-bottles` (`categoryContent.js` L170):**
   - States `"confirm current sizes in stock"` (`stock` is `MISSING` in `catalogue.csv`).
8. **Legacy Category Slugs `'10'` & `'1'` (`seo.js` L838–845):**
   - Hardcoded strings still contain `Mannadi, George Town, Chennai`.
9. **Designer-Named Product URLs (`audit-data.json` L96–113):**
   - 23 URLs in `sitemap.xml` match third-party designer slugs (e.g., `/product/cr7`, `/product/tom-ford-tobacco-vanilla`, `/product/ombre-nomade-louis-vuitton`). Per `seo/rules.md`, flag for owner review; **never** target designer names or "dupe" keywords in copy, titles, or briefs.

---

## 3. E-E-A-T & First-Hand Evidence Audit (Facts Only)

Where first-hand perfumery, packaging, and Chennai trade expertise can strengthen thin/commercial pages **without** inventing claims:

1. **Verifiable First-Hand Facts Already Confirmed (Cite & Surface More Clearly):**
   - **Per-product alcohol-free scope:** Confirmed `YES` in `catalogue.csv` for Arees 8ml roll-ons (`CAT-0001..0043`), Dahab 6ml roll-ons (`CAT-0044..0080`), and Arees Oils concentrated fragrance oils (`CAT-0113+`). Never extend this to `Arees Bakhoor` (`CAT-0085..0090`), `Arees Luxury` (`CAT-0081..0084`), or `Arees Packaging` (`CAT-0093..0112`), where `alcohol_free_confirmed=MISSING`.
   - **Exact two-brand structure:** `Hikma Exports` = Chennai parent company (`Hikma Perfumes` = wholesale/export trade identity); `Arees Perfumes` (8ml roll-ons, oils, bakhoor, luxury) and `Dahab` (6ml roll-ons) = separate retail brands priced independently; `Hallmark of Excellence` = logo trade name only.
   - **Verified packaging specs (`CAT-0093..0112`):** E.g., `6ml Glass Roll-On Bottle` (`CAT-0093`: ₹6.00/pc, 60 pcs ₹360 → 600 pcs ₹5.50/pc), `8ml Roll-On Bottle Set` (`CAT-0094`: ₹6.50/pc, black/gold/silver caps), `Plain Canter Bottle` (`CAT-0095`: ₹150/pc, 12 pcs ₹1,800 → 60 pcs ₹120/pc), `Golden Canter Bottle` (`CAT-0096`), `Golden Canter Curve` (`CAT-0097`), and 20ml–100ml spray bottles (`CAT-0098..0112`). Plus real packaging showcase photo (`/wholesale/rollon-bottle-range.webp` showing patti, gold patti, colour bottles in 2ml–24ml).
   - **Verified B2B workflow & export destinations:** GST invoicing & IEC available (numbers `MISSING` — never invent), written quotation confirming MOQ, unit rate, packing, lead time, shipping & payment terms; confirmed export markets: **Singapore, Malaysia, UAE, Sri Lanka, Saudi Arabia, Maldives**.
2. **Unconfirmed Claims Currently on Site to Remove or Mark `MISSING` Pending Owner Confirmation:**
   - `"30 years of experience"` / `"over 30 years"` (`/about`, `/attar-perfume-shop-south-india`) → Founding year / tenure is `MISSING`.
   - `"10:00 AM - 9:30 PM"` retail hours & `"9:00 AM - 9:30 PM"` wholesale hours (`content.js`) → Conflicts with owner-confirmed GBP hours (`Mon–Sat 10:00–20:00, Sunday closed`, `seo/rules.md` L27).
   - `"in stock"` / `"In stock"` (`seo.js`, `meta.js`, `categoryContent.js`) → `stock=MISSING` on every row of `catalogue.csv`.
   - `"370+ Fragrance Collection"` (`content.js` L845) → Replace with verified counts from `catalogue.csv` or confirm exact active SKU count.
   - `"Can I order samples? Yes."` (`guides.js` L975) → Sample policy is `MISSING`.
   - Missing scent notes on specific products (e.g., `Musk Safi` `CAT-0287`, `Javadhu` `CAT-0019` vs `Javadhu` fragrance oil) → Mark `MISSING` in briefs and request from owner rather than guessing.

---

## 4. Cannibalization & Intent Mapping (`keyword-scout.csv`, `page-plan.csv`, GSC 90d)

### 4.1 Observed Multi-URL Cannibalization (`gsc-2026-12-06-90d-query+page.csv`)

| Query (90d Totals) | Competing URLs Observed in GSC 90d | Canonical Primary Owner (`page-plan.csv`) | Resolution |
|---|---|---|---|
| `hikma exports` (14c / 234i) | `/` (8c/84i/p6.77), `/hikma-exports` (2c/74i/p5.32), `/wholesale` (3c/52i/p4.63), `/about` (1c/24i/p5.83) | `https://www.areesperfumes.in/hikma-exports` (P-001, P-018) | Make `/hikma-exports` the sole corporate/export entity anchor; link to `/hikma-exports` from `/`, `/wholesale`, and `/about` with descriptive anchor text `"Hikma Exports export desk"`. |
| `arees attar` (24c / 307i) & `arees perfume` (21c / 305i) | `/` (42c/389i combined), `/attar-perfume-shop-south-india` (0c/72i), `/product/lords` (0c/61i), `/guides` (0c/25i), `/about` (0c/12i), `/wholesale` (2c/17i) | `https://www.areesperfumes.in/` (P-019) | Strengthen `/` H1 + brand paragraph for `Arees Perfumes`; keep `/attar-perfume-shop-south-india` focused on regional retail delivery (`Chennai & South India`), not generic brand queries. |
| `attar wholesale in chennai` (0c / 17i) & `perfumes wholesale` (2c / 12i) | `/wholesale` (2c/25i combined), `/` (0c/2i), `/attar-perfume-shop-south-india` (0c/2i/p29.50) | `https://www.areesperfumes.in/wholesale` (P-002, P-008) | Remove wholesale-keyword competition from `/attar-perfume-shop-south-india` title/H2s; point wholesale links from South India & guides directly to `/wholesale`. |
| `javadhu fragrance` / `javadhu fragrance oil` (0c / 37i) | `/product/javadhu-2` (0c/25i) vs `/product/7cb75fd3-51ff-4362-b606-eb7c3fe8c3a1` (0c/12i) | Slug URL `/product/javadhu-2` (P-005 `blocked`) | Verify canonical tag & internal links on UUID URLs point strictly to the slug URL; owner decision needed on 301 vs canonical-only for legacy UUIDs. |
| `cyril bottle` (0c / 16i) | `/product/b98a7d9e-896c-4f7e-8fb5-8fc16738b426` (0c/11i) vs `/product/50ml-cyril-spray-bottle` (0c/5i) | Slug URL `/product/50ml-cyril-spray-bottle` | Same UUID-to-slug canonicalization check needed. |
| **Intent Overlap (Structural)** | `/shop` (95 raw words) vs `/retail` (94 raw words); `/attar-perfume-shop-south-india` vs `/guides/buy-attar-chennai` | `/shop` = full catalog; `/retail` = retail consumer entry; `/attar-perfume-shop-south-india` = Chennai/South India delivery page; `/guides/buy-attar-chennai` = informational buying-in-person guide | Differentiate `/retail` (consumer roll-on & gifting picks) from `/shop` (full filterable catalog), and keep `/guides/buy-attar-chennai` strictly educational (how to test on skin, retail vs wholesale prep) linking to `/attar-perfume-shop-south-india` & `/contact`. |

---

## 5. Structured Content Briefs (Top 3 Priorities)

---

### Brief 1 (Priority 1 — Wholesale & Export): `/hikma-exports` & `/wholesale` Entity/Commercial Split

- **Target URLs (Update Existing Only):**
  - Entity & Export Hub: `https://www.areesperfumes.in/hikma-exports` (`page-plan` P-001, P-010, P-018)
  - Commercial B2B Hub: `https://www.areesperfumes.in/wholesale` (`page-plan` P-002, P-008, P-011, P-016)
- **Primary Search Intents:**
  - `/hikma-exports`: Corporate/navigational entity + international export inquiry (`hikma exports`, `hikma perfume`, `perfume exporters in india`, `export attars to UAE/Singapore/Malaysia`).
  - `/wholesale`: Commercial B2B bulk buying (`perfumes wholesale`, `wholesale perfume`, `attar bulk`, `attar wholesale in chennai`, `perfume wholesale in chennai`, `bulk attar suppliers`, MOQ questions).
- **GSC & Audit Evidence:**
  - `hikma exports` 90d: 14c / 234i split across `/` (8c/84i/pos 6.77), `/hikma-exports` (2c/74i/pos 5.32), `/wholesale` (3c/52i/pos 4.63), `/about` (1c/24i/pos 5.83).
  - `/wholesale` 90d: 11c / 146i (`perfumes wholesale` 2c/10i/pos 13.40; `attar wholesale in chennai` 0c/15i/pos 10.20; `wholesale perfume` 2c/2i/pos 14.00; `middle eastern perfume wholesalers in india` 1c/3i/pos 7.67).
  - `audit-data.json`: Both URLs flagged for `George Town, Mannadi, Moore St` in raw HTML (injected by `meta.js` `BUSINESS.address`).
- **Proposed Metadata (English Only, Chennai Only):**
  - `/hikma-exports`:
    - `<title>` (59 chars): `Hikma Exports | Perfume & Attar Exporter in Chennai, India`
    - `<meta description>` (155 chars): `Hikma Exports is the Chennai export desk and parent company of Arees Perfumes and Dahab, supplying attars, fragrance oils, bakhoor and packaging worldwide.`
  - `/wholesale`:
    - `<title>` (57 chars): `Perfume & Attar Wholesale in Chennai | MOQ From 100g`
    - `<meta description>` (156 chars): `Buy wholesale attars, loose fragrance oils from 100g, and Arees/Dahab roll-on packs from 6 pieces in Chennai. Bulk tiers, packaging and written quotations.`
- **Content Outline (H1 / H2 / H3):**
  - **`/hikma-exports`:**
    - **H1:** `Hikma Exports: Perfume & Attar Exporter in Chennai`
    - **H2:** `What Is Hikma Exports?` (Answer-first entity paragraph: parent company of separate retail brands Arees Perfumes & Dahab; `Hikma Perfumes` = trade/wholesale identity; `Hallmark of Excellence` = logo trade name only)
    - **H2:** `Confirmed Export Destinations & Documentation`
      - **H3:** `Active Export Markets` (UAE, Singapore, Malaysia, Sri Lanka, Saudi Arabia, Maldives)
      - **H3:** `GST, IEC & Written Export Quotations` (state GST & IEC held; numbers shared on quotation; checklist of 6 buyer inputs)
    - **H2:** `Exportable Product Lines (Confirmed Catalogue Scope)`
      - **H3:** `Alcohol-Free Roll-On Attars (Arees 8ml & Dahab 6ml)`
      - **H3:** `Bulk Concentrated Fragrance Oils (100g–10kg)`
      - **H3:** `Bakhoor (50g) & Glass Perfume Packaging` (explicitly state `alcohol_free_confirmed=MISSING` for bakhoor & packaging)
    - **H2:** `How Export Enquiries & Quotations Work`
    - **H2:** `Frequently Asked Questions` (entity, GST/IEC, destinations, MOQ, Chennai-only location wording)
  - **`/wholesale`:**
    - **H1:** `Perfume & Attar Wholesale in Chennai`
    - **H2:** `Minimum Order Quantities & Branded Pack Rules` (100g loose oils; 6+ pcs branded packs; Arees & Dahab priced independently)
    - **H2:** `Confirmed Bulk Price Tiers (From Catalogue)`
      - **H3:** `Arees 8ml & Dahab 6ml Roll-On Tiers` (Arees ₹60 MRP → ₹43 max bulk; Dahab ₹40 MRP → ₹36 max bulk)
      - **H3:** `Loose Concentrated Oils (100g, 250g, 500g, 1kg)` (non-designer examples: `Oud Kuwait 1st` `CAT-0298`, `Oudh` `CAT-0301`, `Oudh Omani` `CAT-0314`, `Musk Safi` `CAT-0287`, `White Musk` `CAT-0387`)
      - **H3:** `Arees Bakhoor 50g & Packaging Bottles` (`CAT-0085..0090` ₹220 MRP / ₹180 bulk; `CAT-0093` 6ml bottle ₹6.00/pc, 60–600 pcs; `CAT-0095` canter ₹150→₹120/pc)
    - **H2:** `Private Label, Custom Packaging & Event Orders`
    - **H2:** `Wholesale Process: From SKU List to Chennai Dispatch`
    - **H2:** `Wholesale FAQs` (including honest `MISSING` sample policy — no free-sample promise)
- **E-E-A-T & First-Hand Evidence:**
  - Feature real bottle showcase (`/wholesale/rollon-bottle-range.webp` — patti, gold patti, 2ml–24ml colour bottles) and `CAT-0093..0112` packaging specs.
  - Explain exact commercial mechanics (separate brand tiers for Arees vs Dahab; how written quotation confirms packing, Incoterms/shipping, GST/IEC docs).
- **Internal Link Targets:**
  - Incoming: `/` (Wholesale & Export section), `/about`, `/guides/wholesale-attar-buying-guide`, `/guides/perfume-export-documentation`, `/categories/fragrance-oils`, `/categories/bakhoor`.
  - Outgoing: Cross-link `/hikma-exports` ↔ `/wholesale`, plus `/categories/fragrance-oils`, `/categories/roll-on-attars`, `/categories/bakhoor`, `/guides/private-label-perfume-guide`, `/contact`.
- **Fact-Check Checklist:**
  - [ ] Remove `Moore St`, `Mannadi`, `George Town` from `meta.js` raw contact block & all public copy/descriptions.
  - [ ] No third-party designer fragrance names in bulk oil examples.
  - [ ] No stock claims (`stock=MISSING`).
  - [ ] Do not call bakhoor or packaging alcohol-free.
  - [ ] Keep sample policy honest (`MISSING`, written confirmation via Chennai desk).
- **`MISSING` Inputs Needed from Owner:**
  1. Confirm official wholesale/export desk hours (`9:00 AM–9:30 PM` in `content.js` vs GBP `10:00–20:00`).
  2. Sample order policy (paid sample pack fee, minimum sample weight/pieces, shipping charge).
  3. Whether GST/IEC registration numbers should remain private-on-quote or be summarized without numbers.
  4. Confirmed standard domestic & export dispatch lead-time ranges (if publishable).

---

### Brief 2 (Priority 2 — High-Impression / Low-CTR Rescue): `/guides/bakhoor-guide`

- **Target URL (Update Existing Only):** `https://www.areesperfumes.in/guides/bakhoor-guide` (`page-plan` P-004)
- **Primary Search Intent:** Informational definition & product-selection intent (`what is bakhoor`, `what is bakur`, `bakhoor meaning`, `bakhoor in english`, `bakhoor`, `bakhoor perfume`, `bakhoor fragrance`).
- **GSC & Audit Evidence:**
  - GSC 90d (`gsc-2026-12-06-90d-query+page.csv`): **8 clicks / 2,789 impressions (0.29% CTR)** across 161 queries:
    - `bakhoor`: 0c / 770i / pos 9.82
    - `bakhoor perfume`: 1c / 621i / pos 11.72
    - `bakhoor fragrance`: 1c / 142i / pos 11.00
    - `bakur fragrance`: 1c / 102i / pos 7.95; `bakur perfume`: 1c / 93i / pos 8.68
    - `bakhoor kya hota hai`: 0c / 88i / pos 9.83; `bakhoor meaning`: 0c / 56i / pos 9.64; `bakhoor in english`: 0c / 36i / pos 7.25
    - `bakhoor benefits`: 0c / 37i / pos 11.59
  - On-page gap (`guides.js` L543–546): `<title>` (`Bakhoor Perfume: Six Arees Scents and How to Use`, 48 chars) does not match `<h1>` (`What Is Bakhoor? A Practical Guide to Arees Bakhoor`), lacks `| Arees Perfumes`, and meta description uses `"with benefits"`. Body L582–583 references unstocked `"bakhoor perfume sprays and electric room fresheners"`.
- **Proposed Metadata (English Only, Chennai Only):**
  - `<title>` (59 chars): `What Is Bakhoor? Meaning, Uses & 6 Scents | Arees Perfumes`
  - `<meta description>` (155 chars): `What is bakhoor? Learn the meaning of bakhoor (bukhoor), how scented wood chips are heated safely, and explore six 50g Arees Bakhoor scents from Chennai.`
- **Content Outline (H1 / H2 / H3):**
  - **H1:** `What Is Bakhoor? A Practical Guide to Arees Bakhoor`
  - **H2:** `What Is Bakhoor? (Plain-English Meaning)` (Answer-first 2–3 sentences: fragrant incense / scented wood chips or dense resinous blend heated to fragrance rooms and garments; six 50g Arees Bakhoor scents at ₹220 MRP / max bulk ₹180; note explicitly that `catalogue.csv` records no alcohol-free confirmation for bakhoor)
  - **H2:** `Bakhoor Meaning and Common Spellings (Bukhoor, Bakhour, Bakur)` (English explanation only — do not create Hindi/Tamil/Telugu pages)
  - **H2:** `The Six Arees Bakhoor 50g Scents (Confirmed Catalogue Notes)`
    - **H3:** `Woody & Oud Blends` (`Ameer Al Oudh Bakhoor` `CAT-0085`, `Bait Al Oud Bakhoor` `CAT-0086`)
    - **H3:** `Amber & Oriental Resins` (`Bait Alzawaj Bakhoor` `CAT-0087`, `Ad Dawli` `CAT-0088`)
    - **H3:** `Floral & Musky Blends` (`Jannathul Firdous Bakhoor` `CAT-0089`, `Noora Bakhoor` `CAT-0090`)
  - **H2:** `How Bakhoor Differs from Attar and Oud Oil` (Format comparison: room/fabric incense vs skin-worn alcohol-free attars/oils; clarify per-product alcohol-free status)
  - **H2:** `Safe Heating, Storage & Buying in Chennai or Bulk` (General burner safety without health/air-purifier claims; remove `"bakhoor perfume spray"` references unless stocked; link `/categories/bakhoor` and `/wholesale`)
  - **H2:** `Frequently Asked Questions` (`What does bakhoor mean?`, `Is Arees Bakhoor alcohol-free?` → not confirmed in fragrance book, `What pack size and pricing apply?` → 50g, ₹220 MRP / ₹180 max bulk)
- **Internal Link Targets:**
  - Incoming: `/`, `/categories/bakhoor`, `/wholesale`, `/guides`, `/guides/oud-perfume-guide`.
  - Outgoing: `/categories/bakhoor` (commercial category owner), `/wholesale`, `/hikma-exports`, `/guides/oud-perfume-guide`, `/contact`.
- **Fact-Check Checklist:**
  - [ ] Never describe `Arees Bakhoor` as alcohol-free (`alcohol_free_confirmed=MISSING` on `CAT-0085..0090`).
  - [ ] Remove `"benefits"` framing from meta description and avoid medical/air-purifier claims.
  - [ ] Remove references to `"bakhoor perfume sprays"` / `"electric room fresheners"` not present in `catalogue.csv`.
  - [ ] Keep copy English-only and Chennai-only.
- **`MISSING` Inputs Needed from Owner:**
  1. Confirm exact bakhoor base form (wood chips vs brick/powder), base ingredients, and approximate burn duration per piece.
  2. Confirm whether Arees Bakhoor contains alcohol or is alcohol-free (`alcohol_free_confirmed=MISSING`).
  3. Confirm retail 3-pack price (`₹660` in `categoryContent.js`) and exact wholesale tier breakdown (`12+/24+/36+` vs `price_max_bulk_inr=180` in `catalogue.csv`).

---

### Brief 3 (Priority 3 — Homepage H1/Compliance & Bulk Discovery): `/` & `/categories/fragrance-oils`

- **Target URLs (Update Existing Only):**
  - Homepage: `https://www.areesperfumes.in/` (`page-plan` P-019)
  - Category Hub (currently *Discovered – currently not indexed*): `https://www.areesperfumes.in/categories/fragrance-oils` (`page-plan` P-009)
- **Primary Search Intents:**
  - `/`: Brand + primary retail/wholesale entry (`arees`, `arees perfume`, `arees attar`, `arees attars & perfumes`).
  - `/categories/fragrance-oils`: Commercial bulk fragrance oil & attar base discovery (`bulk fragrance oil suppliers India`, `dpg oil for attar`, `honey oudh`, `oud fragrance`).
- **GSC & Audit Evidence:**
  - `/` 90d: 67c / 1,050i across 58 queries (`arees attar` 23c/171i/pos 1.95; `arees perfume` 19c/218i/pos 2.06; `arees` 7c/359i/pos 3.82 — only 1.95% CTR!).
  - `/categories/fragrance-oils`: *Discovered – currently not indexed* in GSC; `keyword-scout.csv` lists `dpg oil for attar` (0c/42i/pos 9.74), `honey oudh` (0c/33i/pos 7.79), `oud fragrance` (0c/16i/pos 23.25), and untested `bulk fragrance oil suppliers India`.
  - `audit-data.json`: `/` H1 is generic `"YOUR SCENT, YOUR SIGNATURE"`, meta description is 163 chars, and `HOME_FAQS` triggers `George Town, Mannadi, Moore St` flags plus blanket `"100% alcohol-free"` and `9:30 PM` hours conflicts.
- **Proposed Metadata (English Only, Chennai Only):**
  - `/` (Homepage):
    - `<title>` (61 chars — keep): `Arees Perfumes | Attars, Bakhoor & Arabic Perfumes in Chennai`
    - `<meta description>` (154 chars — trimmed under 160): `Shop Arees Perfumes & Dahab attars, oud, bakhoor and concentrated fragrance oils in Chennai. Retail delivery across India plus bulk wholesale and export.`
  - `/categories/fragrance-oils`:
    - `<title>` (57 chars): `Concentrated Fragrance Oils & Attar Bases | Arees Perfumes`
    - `<meta description>` (155 chars): `Concentrated alcohol-free fragrance oils from Arees Oils in Chennai. Supplied in 100g to 10kg bulk tiers for perfumers, retail counters and export buyers.`
- **Content Outline (H1 / H2 / H3):**
  - **`/` (Homepage):**
    - **H1:** `Alcohol-Free Attars, Oud & Fragrance Oils from Chennai` (replaces slogan `"YOUR SCENT, YOUR SIGNATURE"`; move slogan to eyebrow or subcopy)
    - **H2:** `What Is Arees Perfumes?` (Answer-first brand disambiguation: retail brand under Hikma Exports alongside sister brand Dahab; retail, wholesale & export from Chennai)
    - **H2:** `Shop by Category` (link directly to `/categories/roll-on-attars`, `/categories/fragrance-oils`, `/categories/bakhoor`, `/categories/display-bottles`, `/categories/spray-bottles`, `/categories/roll-on-bottles`, `/categories/face-wash`)
    - **H2:** `Our Brands: Arees & Dahab` (8ml Arees vs 6ml Dahab; clear distinction)
    - **H2:** `Wholesale & Export Supply (Hikma Exports)` (link `/wholesale` and `/hikma-exports` cleanly so `/` stops cannibalizing `hikma exports`)
    - **H2:** `Frequently Asked Questions` (Chennai-only location wording; per-product alcohol-free scope; owner-confirmed `10:00–20:00` Mon–Sat hours)
  - **`/categories/fragrance-oils`:**
    - **H1:** `Fragrance Oil` (or `Concentrated Fragrance Oils`)
    - **H2:** `What Are Arees Oils Concentrated Fragrance Oils?` (Answer-first: alcohol-free concentrates per book family guide, 100g–10kg tiers)
    - **H2:** `Confirmed Oud, Musk & Traditional Oil Tiers (Non-Designer Selection)`
      - **H3:** `Oud & Wood Oils` (`Oud Kuwait 1st` `CAT-0298`, `Oudh` `CAT-0301`, `Oudh Omani` `CAT-0314`, `Shahi Oudh Arees` `CAT-0354`)
      - **H3:** `Musk Oils` (`Musk Safi` `CAT-0287`, `Musk Tahara Liquid` `CAT-0289`, `White Musk` `CAT-0387`)
    - **H2:** `How to Evaluate a Wholesale Fragrance Oil Supplier` (catalogue notes, written tier pricing, GST/IEC, batch/quotation checklist; no copied competitor claims)
    - **H2:** `Ordering Retail or 100g–10kg Bulk from Chennai`
- **Internal Link Targets:**
  - Ensure `/` body & footer link prominently to `/categories/fragrance-oils` and `/categories/roll-on-attars`; link `/categories/fragrance-oils` ↔ `/wholesale`, `/hikma-exports`, `/guides/oud-perfume-guide`, `/guides/wholesale-attar-buying-guide`.
- **Fact-Check Checklist:**
  - [ ] Replace blanket `"Every attar, oud and fragrance oil we sell is 100% alcohol-free"` with per-product confirmed scope.
  - [ ] Remove `Moore St / Mannadi / George Town` from `HOME_FAQS` and public copy.
  - [ ] Exclude all designer-named oils from featured bulk tables on `/categories/fragrance-oils`.
  - [ ] Never state `stock` or invent scent notes where `catalogue.csv` is blank (e.g., `Musk Safi` `CAT-0287`).
- **`MISSING` Inputs Needed from Owner:**
  1. Confirm homepage/retail hours display (`10:00–20:00` vs `10:00–21:30` in `content.js`).
  2. Confirm whether `YOUR SCENT, YOUR SIGNATURE` can become a decorative eyebrow/subheadline so the `<h1>` carries primary keywords.
  3. Provide verified scent notes for blank high-impression oils (`Musk Safi` `CAT-0287`, `Javadhu` `CAT-0019` / oil).
  4. Confirm founding year (or remove `"30 years"` across `/about` and `/attar-perfume-shop-south-india`).
