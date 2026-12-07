DRAFT — not published

# Content brief CSB-2026-12-06-08 — White musk perfume oil product page improvement

**Date:** 2026-12-06  
**Status:** DRAFT — not published. No live content was edited, no page created, nothing published.  
**Priority:** Medium-high — product page already earning clicks today (2026-12-06 measured).  
**Approval:** Product copy/schema changes require owner approval and a person with edit rights. This is a brief only.

## 1. Target existing URL
`https://www.areesperfumes.in/product/white-musk-2` — update this existing product page only. This is the page in the GSC row for "white musk perfume oil" (KS-2026-12-06-001). Do **not** create a new white-musk page. Note there is also an Arees 8 ml roll-on "White Musk" (CAT-0042, slug `arees-white-musk`) — keep the two products distinct; this brief is for the **Arees Oils fragrance oil** at `/product/white-musk-2` (CAT-0387, slug `white-musk-2`).

## 2. Main buyer question and search intent (with source)
- **"white musk perfume oil"** — commercial product intent. Source: KS-2026-12-06-001, GSC 28d (2026-11-08..2026-12-05, CLI run 2026-12-06): **3 clicks / 13 impressions / 23.08% CTR / pos 9.38** on `/product/white-musk-2`. This is one of the few non-brand product queries with measured clicks — improve the existing page rather than propose a new one.
- No stock, review or rating claim is measured or confirmed — do not add any.

## 3. Answer-first opening and outline (draft skeleton for seo-writer)
**Answer-first opening (draft):** "White Musk by Arees Oils is a concentrated perfume oil with a white musk, powder and soft floral profile. It is supplied in 100 g to 10 kg bulk tiers, and the fragrance book confirms it as an alcohol-free concentrate."

**Sections (4):**
1. Product definition — name, brand/line, size tiers, confirmed notes and alcohol-free status (per-product).
2. Scent profile — verbatim catalogue notes only; no invented longevity, no medical/skin claims.
3. Bulk tiers — 100 g / 250 g / 500 g / 1 kg prices from the catalogue; link `/wholesale` for MOQ and written quotation.
4. Related musk oils and enquiry — link to related Arees Oils musk products and `/hikma-exports` for export; `/contact` for enquiries.

## 4. Exact product facts (catalogue row / source)
| Field | Value | Source |
|---|---|---|
| Name / brand / line | White Musk / Arees Oils / fragrance oil | CAT-0387, `seo/inputs/catalogue.csv` |
| Size | 100g–10kg | CAT-0387 |
| Notes (verbatim) | "white musk, powder and soft florals" | CAT-0387 |
| 100 g MRP | ₹475 | CAT-0387 |
| Bulk tiers (100/250/500 g / 1 kg) | 475 / 1,000 / 1,800 / 3,300 | CAT-0387 `price_tiers_100_250_500_1kg` |
| Alcohol-free | `YES` — "alcohol-free concentrate (book family guide)" | CAT-0387 `confirmed_claims` |
| Stock | `MISSING` | CAT-0387 `stock` |
| Brand note | "Arees interpretation; designer names indicate scent direction only (book)" | CAT-0387 `brand_note` — keep out of public copy as a third-party reference |
| Image | Cloudinary URL in CAT-0387 (`.../white-musk-2` image path) | CAT-0387 `image_url` |

Source for all: owner-supplied `Arees-Fragrance-Book.html` via catalogue.csv, status `CONFIRMED FROM BOOK`.  
**MISSING / do not invent:** stock, reviews, ratings, awards, certificates, wear time, any "natural"/"halal"/skin-safe/medical claim, any designer-brand or "dupe" framing.

## 5. Internal links in/out, image/alt needs, schema needs
- **Links in:** `/categories/fragrance-oils`, `/wholesale`, homepage `/`, related Arees Oils musk product pages.
- **Links out:** `/categories/fragrance-oils`, `/wholesale`, `/hikma-exports`, `/contact`.
- **Images/alt:** use only the CAT-0387 catalogue image; alt "Arees Oils White Musk fragrance oil — 100 g bulk tier"; English, descriptive; no competitor images. Rendered image/alt inventory `MISSING` (AUD-2026-12-04-010) — verify before claiming.
- **Schema:** Product JSON-LD with catalogue-confirmed price and tiers; **omit** stock/availability (MISSING) and any aggregateRating/review; keep alcohol-free claim only as stated in the catalogue. Preserve existing SEO helpers (AUD-008).

## 6. Expected measurement
- **GSC** (`tools/gsc/report.js --dimension query,page`): watch "white musk perfume oil" on `/product/white-musk-2` — baseline 3c/13i/23.08% CTR/pos 9.38 (KS-2026-12-06-001). Success = clicks above 3 and position improving from ~9.4.
- **GA4:** `screenPageViews` / `totalUsers` for `pagePath=/product/white-musk-2`.
- No stock claim, no new page, no live edit.
