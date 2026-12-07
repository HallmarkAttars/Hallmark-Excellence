DRAFT — not published

# Content brief CSB-2026-12-06-10 — Oud guide: answer-first sourcing section

**Date:** 2026-12-06  
**Status:** DRAFT — not published. No live content was edited, no page created, nothing published.  
**Priority:** Medium — zero-click guide with measured impressions (consolidated top-10 fix).  
**Approval:** Guide copy/schema changes require owner approval and a person with edit rights. This is a brief only.

## 1. Target existing URL
`https://www.areesperfumes.in/guides/oud-perfume-guide` — update this existing guide only (page-plan P-014, AEO-024, AUD-2026-12-04-014). Do **not** create a new "buy oud oil" page. The separate query "where can I buy authentic oud oil online" is dominated by third parties (SERP-20261205-017, SERP-20261206-020) — answer it on this page with catalogue-backed sourcing facts, without duplicating a product page.

## 2. Main buyer question and search intent (with source)
- **"Where can I buy oud oil in bulk?" / "oud fragrance" / "oud vs musk vs amber"** — commercial investigation + informational intent. Sources: AEO-024; P-014; AUD-2026-12-04-014 (GSC 90d 0 clicks / 213 impressions / pos 9.26; 28d "oud fragrance" 13i, "oud and amber perfume" 4i, all 0 clicks); KS-2026-12-05-028 "oud fragrance" 0c/16i/pos 23.25; KS-2026-12-06-016 "oud vs musk vs amber" 0c/6i/pos 8.0.
- **Language guardrail:** Hindi-script queries ("उद इत्र" 9i, "ऊद इत्र" 6i — AUD-2026-12-04-014) land on this English guide — answer in English only, no language variants.
- **Third-party guardrail:** SERP-20261205-017/20261206-020 show adjacent dupe/purity/price claims from other sellers — flag as data, do not adopt, do not target any brand or "dupe" query (rule 4, rule 8).

## 3. Answer-first opening and outline (draft skeleton for seo-writer)
**Answer-first opening (draft):** "Arees Oils lists oud oils such as Oudh, Oud Kuwait 1st, Oudh Omani and Shahi Oudh Arees in 100 g to 10 kg bulk tiers. Hikma Exports handles wholesale and export enquiries for them from Chennai. These fragrance oils are confirmed as alcohol-free concentrates in the fragrance book."

**Sections (5):**
1. Buying oud oil in bulk — answer-first sourcing paragraph; link `/hikma-exports` and `/wholesale`.
2. Oud oil examples with catalogue facts — Oudh, Oud Kuwait 1st, Oudh Omani, Shahi Oudh Arees (table in §4); no third-party names.
3. Oud vs musk vs amber — distinguish by **catalogue notes/family labels only** (e.g. "regional oud", "regal oud"); no invented chemistry or purity claims.
4. Verification before a bulk order — catalogue notes, written quotation, GST/IEC (numbers `MISSING`); link `/guides/wholesale-attar-buying-guide`.
5. Enquiry — buyer checklist (destination, product list, pack sizes, quantities, labelling, shipping terms — AEO-020); `/contact`.

## 4. Exact product facts (catalogue row / source)
| Row | Product | Notes / family | 100 g MRP | Tiers (100/250/500 g / 1 kg) | Alcohol-free | Stock |
|---|---|---|---|---|---|---|
| CAT-0301 | Oudh | "resinous woods, warm amber" | ₹2,000 | 2,000 / 5,000 / 10,000 / 20,000 | YES ("alcohol-free concentrate (book family guide)") | MISSING |
| CAT-0298 | Oud Kuwait 1st | "resinous oud, smoke and dry woods" | ₹3,000 | 3,000 / 7,000 / 11,000 / 20,000 | YES | MISSING |
| CAT-0314 | Oudh Omani | "resinous oud, smoke and dry woods" | ₹1,000 | 1,000 / 2,100 / 4,100 / 8,000 | YES | MISSING |
| CAT-0354 | Shahi Oudh Arees | "dark oud, saffron and warm amber" / family "regal oud" | ₹600 | 600 / 1,250 / 2,200 / 4,100 | YES | MISSING |

Source for all: owner-supplied `Arees-Fragrance-Book.html` via `seo/inputs/catalogue.csv`, brand=Arees Oils, line=fragrance oil, size=100g–10kg, status `CONFIRMED FROM BOOK`.  
**MISSING / do not invent:** purity/GC-MS certification, stock, reviews, awards, fixed lead times, medical claims, any third-party "authentic"/"dupe" comparison. Use only the catalogue-confirmed price/tier numbers.

## 5. Internal links in/out, image/alt needs, schema needs
- **Links in:** `/categories/fragrance-oils`, `/wholesale`, `/hikma-exports`, homepage `/`.
- **Links out:** `/categories/fragrance-oils`, `/wholesale`, `/hikma-exports`, `/guides/wholesale-attar-buying-guide`, `/contact`.
- **Images/alt:** catalogue Cloudinary images for CAT-0301/0298/0314/0354 only; alt "Arees Oils <Oud name> fragrance oil — 100 g bulk tier"; English, descriptive; no competitor images. Rendered alt coverage `MISSING` (AUD-2026-12-04-010) — verify before claiming.
- **Schema:** FAQPage for "where can I buy oud oil in bulk?" and "how are oud, musk and amber different?" (answers limited to catalogue facts); Product/ItemList markup only with catalogue-confirmed prices and no stock/review/aggregateRating. Preserve existing JSON-LD helpers (AUD-008).

## 6. Expected measurement
- **GSC** (`tools/gsc/report.js --dimension query,page`): watch "oud fragrance", "oud vs musk vs amber", "oud and amber perfume" on `/guides/oud-perfume-guide`. Baseline: 0 clicks / 213 impressions / pos 9.26 (90d); "oud fragrance" 0c/16i/pos 23.25. Success = clicks appear and position improves from ~9–23.
- **GA4:** `screenPageViews` / `totalUsers` for `pagePath=/guides/oud-perfume-guide`.
- No dupe/third-brand targeting, no language variants, no live edit.
