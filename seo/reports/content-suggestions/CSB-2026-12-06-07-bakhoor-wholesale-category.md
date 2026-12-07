DRAFT — not published

# Content brief CSB-2026-12-06-07 — Bakhoor category: bulk-buyer answer-first section

**Date:** 2026-12-06  
**Status:** DRAFT — not published. No live content was edited, no page created, nothing published.  
**Priority:** Medium-high — owner priority: wholesale/export + bakhoor.  
**Approval:** Content change requires owner approval and a person with edit rights. This is a brief only.

## 1. Target existing URL
`https://www.areesperfumes.in/categories/bakhoor` — update this existing category page only (page-plan P-012, AEO-023). Do **not** create a separate "wholesale bakhoor suppliers" page — the query is a topic/gap observation and the need is served by this category plus `/wholesale`.

## 2. Main buyer question and search intent (with source)
- **"Can I buy bakhoor in bulk?" / "bulk bakhoor suppliers India wholesale 50 g retailers"** — commercial investigation intent. Sources: AEO-023; P-012; KS-2026-12-06-019 (public SERP observation only — `MISSING` metrics, **untested**, no volume estimated; competitors observed, text/images not copied). Also KS-2026-12-05-023 "bakhoor perfume" 0c/568i/pos 11.73 and KS-2026-12-05-017/018 ("bakur fragrance"/"bakur perfume") land on the guide — internal-link the guide, do not duplicate it here.
- **Definition intent belongs on the guide:** "what is bakhoor", "bakhoor meaning", "bakhoor in english" → `/guides/bakhoor-guide` (CSB-2026-12-06-01). This category page should answer the **buying** question, not repeat the definition.
- **Compliance:** bakhoor is **never** alcohol-free (book records `MISSING`); no medical/benefit claims; no third-party brand targeting.

## 3. Answer-first opening and outline (draft skeleton for seo-writer)
**Answer-first opening (draft):** "Hikma Exports supplies Arees Bakhoor to retailers, gift shops and export buyers. The range is six 50 g scents — Ameer Al Oudh, Bait Al Oud, Bait Alzawaj, Ad Dawli, Jannathul Firdous and Noora. The fragrance book records no alcohol-free confirmation for bakhoor; contact the Chennai desk for bulk terms in writing."

**Sections (4):**
1. Bulk bakhoor offering — six 50 g scents, MRP ₹220 / max bulk ₹180 (catalogue); **no** alcohol-free claim.
2. The six scents — short catalogue-note list/table (see §4); link to individual product pages where they exist; no competitor images.
3. Buyer criteria for bulk incense — verify scent list, jar size, tier pricing and written quotation; general checklist, not copied from competitors.
4. Ordering and definition — link `/wholesale` for MOQ/export terms and `/guides/bakhoor-guide` for "what is bakhoor".

## 4. Exact product facts (catalogue row / source)
Six rows, all brand `Arees Bakhoor`, line `bakhoor`, size `50g`, MRP **₹220**, max bulk **₹180**, `alcohol_free_confirmed=MISSING`, `confirmed_claims` blank, `stock=MISSING`. Source: owner-supplied `Arees-Fragrance-Book.html` via `seo/inputs/catalogue.csv`, `CONFIRMED FROM BOOK`.

| Row | Scent | Notes (verbatim) |
|---|---|---|
| CAT-0085 | Ameer Al Oudh Bakhoor | "Regal oud — deep agarwood, warm spice & amber-rich woods" |
| CAT-0086 | Bait Al Oud Bakhoor | "Rich oud-forward incense — woody, resinous, softly smoky" |
| CAT-0087 | Bait Alzawaj Bakhoor | "Celebratory amber & sweet resin — weddings & functions" |
| CAT-0088 | Ad Dawli | "Balanced oriental — warm spice, amber & smooth woods" |
| CAT-0089 | Jannathul Firdous Bakhoor | "Lush floral-fruity blossom over a warm musky base" |
| CAT-0090 | Noora Bakhoor | "Powdery floral-musk, soft amber — clean & comforting" |

**MISSING (do not invent):** bulk tier table (`price_tiers_100_250_500_1kg` empty for these rows), stock, certificates, reviews, any alcohol-free/natural/halal/medical claim. The "50 g retailers" phrase in the observed query is a search term, not a confirmed buyer relationship — do not claim retailer partnerships.

## 5. Internal links in/out, image/alt needs, schema needs
- **Links in:** `/wholesale`, `/hikma-exports`, homepage `/`, `/guides/bakhoor-guide`.
- **Links out:** `/guides/bakhoor-guide` (definition), `/wholesale`, `/hikma-exports`, `/contact`.
- **Images/alt:** six catalogue Cloudinary images (CAT-0085–CAT-0090) only; alt "Arees Bakhoor <Scent> 50 g jar"; no competitor images. Rendered alt coverage `MISSING` (AUD-2026-12-04-010) — verify before claiming.
- **Schema:** FAQPage for "can I buy bakhoor in bulk?" with an answer that directs to the written quotation; ItemList/Product only with catalogue-confirmed price; **no** aggregateRating/review; **no** alcohol-free property for bakhoor.

## 6. Expected measurement
- **GSC** (`tools/gsc/report.js --dimension query,page`): the bulk query is **untested** (`MISSING` metrics, KS-2026-12-06-019) — treat as a watch item, not a target with claimed volume. Watch "bakhoor perfume"/"bakur perfume" impressions on this category vs the guide and any new clicks on `/categories/bakhoor`.
- **GA4:** `screenPageViews` / `totalUsers` for `pagePath=/categories/bakhoor`.
- No new page, no indexing request, no sitemap submission.
