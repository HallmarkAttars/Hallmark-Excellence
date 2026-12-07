DRAFT — not published

# Content brief CSB-2026-12-06-01 — Bakhoor guide: answer-first "what is bakhoor" definition

**Date:** 2026-12-06  
**Status:** DRAFT — not published. No live content was edited, no page created, nothing published.  
**Priority:** High — owner-flagged bakhoor definition gap.  
**Approval:** Any title/meta/copy/schema change is a separate owner-approved, person-with-edit-rights action. This is a brief only.

## 1. Target existing URL
`https://www.areesperfumes.in/guides/bakhoor-guide` — update this existing guide only. Do **not** create a second bakhoor page (would be a doorway duplicate of a URL that already earns ~3,288 impressions/90d) and do not change the URL. Align the live title with the H1 question already on the page.

## 2. Main buyer question and search intent (with source)
- **"What is bakhoor?" / "bakhoor meaning" / "bakhoor in english"** — informational definition intent. Sources: AUD-2026-12-04-004 (live title "Bakhoor Perfume: Six Arees Scents and How to Use" conflicts with H1 "What Is Bakhoor? A Practical Guide to Arees Bakhoor"; 90d 7c / 3,288i / 0.21% CTR / pos 9.55); AEO-008; KS-2026-12-06-010 "bakhoor meaning" 0c/54i/pos 7.96; KS-2026-12-06-011 "bakhoor in english" 0c/36i/pos 7.25; KS-2026-12-05-016 "bakhoor fragrance" 1c/105i/pos 11.33; KS-2026-12-05-022/023/024; SERP-20261206-017 (guide is #1 organic for "what is bakur", title still mismatches H1; 28d 1c/8i/pos 5.13).
- **Language guardrail:** non-English queries ("bakhoor kya hota hai" 88i, "bakhoor in telugu" 72i, "बखूर क्या होता है" 59i, etc.) already land on this guide — AUD-2026-12-04-005. Answer in **English only**; do not create Tamil/Hindi/Telugu variants.
- **"bakhoor benefits"** (KS-2026-12-06-012, 35i) is a benefit-shaped query, but no benefit, medical, halal, natural or skin-safety claim is confirmed in the catalogue. Treat it as a definition + product-facts need; publish no such claim (rule 2).

## 3. Answer-first opening and outline (draft skeleton for seo-writer)
**Answer-first opening (draft; writer to finalise):** "Bakhoor is a fragrant incense. Arees Bakhoor is a 50 g incense range in six scents — Ameer Al Oudh, Bait Al Oud, Bait Alzawaj, Ad Dawli, Jannathul Firdous and Noora — sold by Arees Perfumes, Chennai." Add one plain sentence that the fragrance book records **no alcohol-free confirmation for bakhoor** (never call bakhoor alcohol-free).

**Sections (5):**
1. What bakhoor is — plain-English definition. State clearly that composition/ingredients, burn time and how-to-use instructions are `MISSING` in the fragrance book and are not published by us.
2. The six Arees Bakhoor scents (50 g) — table of scent name + catalogue notes.
3. Bakhoor vs roll-on attars and fragrance oils — format difference; alcohol-free status is confirmed **per product** for roll-ons/oils, not for bakhoor.
4. Buying bakhoor in Chennai and in bulk — **Chennai-only** public wording; link to `/categories/bakhoor` and `/wholesale`.
5. FAQs — "What is bakhoor?", "Is Arees Bakhoor alcohol-free?" (answer: no confirmation recorded — do not claim), "What size are the jars?" (50 g).

## 4. Exact product facts (catalogue row / source)
All six rows: brand `Arees Bakhoor`, line `bakhoor`, size `50g`, MRP **₹220**, max bulk **₹180**, `alcohol_free_confirmed=MISSING`, `confirmed_claims` blank, `stock=MISSING`. Source for every row: owner-supplied `Arees-Fragrance-Book.html` via `seo/inputs/catalogue.csv`, status `CONFIRMED FROM BOOK`.

| Catalogue row | Product | Notes (verbatim from book) |
|---|---|---|
| CAT-0085 | Ameer Al Oudh Bakhoor | "Regal oud — deep agarwood, warm spice & amber-rich woods" |
| CAT-0086 | Bait Al Oud Bakhoor | "Rich oud-forward incense — woody, resinous, softly smoky" |
| CAT-0087 | Bait Alzawaj Bakhoor | "Celebratory amber & sweet resin — weddings & functions" |
| CAT-0088 | Ad Dawli | "Balanced oriental — warm spice, amber & smooth woods" |
| CAT-0089 | Jannathul Firdous Bakhoor | "Lush floral-fruity blossom over a warm musky base" |
| CAT-0090 | Noora Bakhoor | "Powdery floral-musk, soft amber — clean & comforting" |

**MISSING (do not invent):** bulk tier table (`price_tiers_100_250_500_1kg` empty for all six), stock, composition, burn time, safety, certifications, any "natural"/"halal" claim.  
**Compliance:** bakhoor is **never** described as alcohol-free; no medical claims; no third-party designer-brand or "dupe" content; do not copy competitor text or images.

## 5. Internal links in/out, image/alt needs, schema needs
- **Links in:** homepage `/`, `/categories/bakhoor`, `/wholesale`, `/guides/attar-vs-perfume-oil`, `/brand/arees`.
- **Links out:** `/categories/bakhoor`, `/wholesale`, `/hikma-exports`, `/guides/roll-on-attar-guide`, `/contact`.
- **Images/alt:** use only the six catalogue Cloudinary images in CAT-0085–CAT-0090. Suggested alt: "Arees Bakhoor <Scent> 50 g jar"; decorative images `alt=""`. AUD-2026-12-04-010 found 0 `<img>` elements in the static crawl, so rendered alt coverage is `MISSING` — verify in rendered HTML/Rich Results Test before claiming image coverage.
- **Schema:** FAQPage for the three questions (no medical answers); retain existing Article type if present. Product markup only with catalogue-confirmed price and **no** aggregateRating/review (none confirmed) and **no** alcohol-free property for bakhoor.

## 6. Expected measurement
- **GSC** (read-only `tools/gsc/report.js --dimension query,page`): watch "bakhoor meaning", "bakhoor in english", "what is bakur", "bakhoor fragrance", "bakhoor" on page `/guides/bakhoor-guide`. Baseline: page 90d 7c/3,288i/0.21% CTR/pos 9.55; "bakhoor" 0c/726i. Success = clicks/CTR rise on definition queries while impressions are retained.
- **GA4** (read-only `tools/ga4/report.js`): `screenPageViews` and `totalUsers` for `pagePath=/guides/bakhoor-guide` (page_view event).
- No indexing request, sitemap submission or live edit is part of this brief.
