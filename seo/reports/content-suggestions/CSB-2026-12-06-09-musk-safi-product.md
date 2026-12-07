DRAFT — not published

# Content brief CSB-2026-12-06-09 — Musk Safi product page improvement

**Date:** 2026-12-06  
**Status:** DRAFT — not published. No live content was edited, no page created, nothing published.  
**Priority:** Medium — high impressions, zero clicks (consolidated top-10 fix).  
**Approval:** Product copy/schema changes require owner approval and a person with edit rights. This is a brief only.

## 1. Target existing URL
`https://www.areesperfumes.in/product/musk-safi` — update this existing product page only (consolidated fix #10, AUD-2026-12-04-013). Do **not** create a new page; the product already has a URL and measured demand.

## 2. Main buyer question and search intent (with source)
- **"musk safi" / "musk safi perfume" / "musk safi attar"** — commercial product intent. Sources: AUD-2026-12-04-013 (GSC 90d page report 0 clicks / 223 impressions / 0.00% CTR / pos 13.85; 28d "musk safi" 98i, "musk safi perfume" 72i, "musk safi attar" 7i, all 0 clicks); KS-2026-12-05-025/026. The note in the audit is that title/description/schema should be reviewed against catalogue facts — not that new content is needed.
- No review, rating or stock signal is measured — do not add any.

## 3. Answer-first opening and outline (draft skeleton for seo-writer)
**Answer-first opening (draft):** "Musk Safi by Arees Oils is a concentrated perfume oil supplied in 100 g to 10 kg bulk tiers. The fragrance book confirms it as an alcohol-free concentrate; the book publishes no scent-note description for this oil (`MISSING`)."

**Sections (4):**
1. Product definition — name, brand/line, size, alcohol-free status; say plainly that notes are `MISSING` rather than inventing them.
2. Bulk tiers — catalogue price/tier table; link `/wholesale`.
3. Related musk oils — link to catalogue-backed musk products (e.g. Musk Tahara Liquid CAT-0289, White Musk CAT-0387) without claiming equivalence.
4. Enquiry — `/hikma-exports` for export, `/contact` for trade enquiries; written quotation.

## 4. Exact product facts (catalogue row / source)
| Field | Value | Source |
|---|---|---|
| Name / brand / line | Musk Safi / Arees Oils / fragrance oil | CAT-0287, `seo/inputs/catalogue.csv` |
| Size | 100g–10kg | CAT-0287 |
| Notes | blank in book → **`MISSING`** (do not invent notes) | CAT-0287 `notes` |
| 100 g price | ₹800 | CAT-0287 `price_mrp_inr` |
| Bulk tiers | 800 / 1,400 / 2,750 / 5,250 | CAT-0287 `price_tiers_100_250_500_1kg` |
| Alcohol-free | `YES` — "alcohol-free concentrate (book family guide)" | CAT-0287 `confirmed_claims` |
| Stock | `MISSING` | CAT-0287 `stock` |
| Image | Cloudinary URL in CAT-0287 | CAT-0287 `image_url` |

Source for all: owner-supplied `Arees-Fragrance-Book.html` via catalogue.csv, `CONFIRMED FROM BOOK`.  
**MISSING / do not invent:** scent notes, stock, wear time, reviews, awards, certificates, halal/natural/skin-safe/medical claims. Keep the catalogue note "Arees interpretation; designer names indicate scent direction only (book)" out of public copy as a third-party reference.

## 5. Internal links in/out, image/alt needs, schema needs
- **Links in:** `/categories/fragrance-oils`, `/wholesale`, homepage `/`, related Arees Oils product pages.
- **Links out:** `/categories/fragrance-oils`, `/wholesale`, `/hikma-exports`, `/contact`.
- **Images/alt:** CAT-0287 catalogue image only; alt "Arees Oils Musk Safi fragrance oil — 100 g bulk tier"; English; no competitor images. Rendered alt coverage `MISSING` (AUD-2026-12-04-010) — verify before claiming.
- **Schema:** Product JSON-LD with catalogue-confirmed price/tiers; **omit** stock/availability and aggregateRating/review (all `MISSING`); preserve existing JSON-LD helpers (AUD-008); no designer-brand/dupe markup.

## 6. Expected measurement
- **GSC** (`tools/gsc/report.js --dimension query,page`): watch "musk safi", "musk safi perfume", "musk safi attar" on `/product/musk-safi`. Baseline: 0 clicks / 223 impressions / 0.00% CTR / pos 13.85 (90d). Success = first clicks appear and position improves from ~14.
- **GA4:** `screenPageViews` / `totalUsers` for `pagePath=/product/musk-safi`.
- No live edit, no new page.
