DRAFT — not published

# Content brief CSB-2026-12-06-06 — Fragrance oils category: bulk supplier answer-first section

**Date:** 2026-12-06  
**Status:** DRAFT — not published. No live content was edited, no page created, nothing published.  
**Priority:** High — owner priority: wholesale/export.  
**Approval:** Content change requires owner approval and a person with edit rights; recheck index status only, no indexing request. This is a brief only.

## 1. Target existing URL
`https://www.areesperfumes.in/categories/fragrance-oils` — update this existing category page only (page-plan P-009, AEO-006). It is currently "Discovered – currently not indexed" (AUD-2026-12-04-006) despite HTTP 200, self-canonical, index,follow and 692-word content — a content/link gap, not a technical blocker. Do **not** create a separate "supplier" page.

## 2. Main buyer question and search intent (with source)
- **"What are the oud and fragrance oils sold by Arees Perfumes?" / "bulk fragrance oil suppliers India"** — commercial investigation + definitional intent. Sources: AEO-006; KS-2026-12-05-040 "bulk fragrance oil suppliers India" (untested public SERP observation — no volume estimated); KS-2026-12-05-029 "dpg oil for attar" 0c/42i/pos 9.74; KS-2026-12-05-030 "honey oudh" 0c/33i/pos 7.79; KS-2026-12-05-028 "oud fragrance" 0c/16i; P-009.
- **Language guardrail:** Hindi-script oud queries in AUD-2026-12-04-014 ("उद इत्र" 9i, "ऊद इत्र" 6i) land on the English oud guide — answer in English only, no language pages.
- **Third-party guardrail:** most Arees Oils rows carry designer names in the catalogue, but the book states "Designer names indicate scent direction only; all oils are Arees interpretations" (rules line 20). Use only non-designer, house-named oils below; **never** build/optimise content around third-party brand or "dupe" names (AUD-2026-12-04-008, SERP-20261206-021).

## 3. Answer-first opening and outline (draft skeleton for seo-writer)
**Answer-first opening (draft):** "Arees Oils fragrance oils are concentrated perfume oils supplied in 100 g to 10 kg tiers for blending, decanting and finished perfume production. The range includes oud oils such as Oudh, Oud Kuwait 1st and Oudh Omani; the fragrance book confirms alcohol-free concentrate status for these oils."

**Sections (5):**
1. What these fragrance oils are — concentration, tier structure; alcohol-free confirmed **for these oils only**.
2. Oud oil examples with catalogue facts — Oudh, Oud Kuwait 1st, Oudh Omani (table in §4); no designer names.
3. Bulk tiers and how to order — 100 g / 250 g / 500 g / 1 kg column; MOQ 100 g; written quotation; link `/wholesale`.
4. Verification for trade buyers — catalogue-backed notes, GST/IEC (numbers `MISSING`), supplier checklist; link `/guides/wholesale-attar-buying-guide`.
5. Sourcing oud in bulk — link `/guides/oud-perfume-guide` and `/hikma-exports` for export enquiries.

## 4. Exact product facts (catalogue row / source)
| Row | Product | Notes (book) | Size | 100g MRP | Tiers 100/250/500/1kg | Alcohol-free | Stock |
|---|---|---|---|---|---|---|---|
| CAT-0301 | Oudh | "resinous woods, warm amber" | 100g–10kg | ₹2,000 | 2,000 / 5,000 / 10,000 / 20,000 | YES ("alcohol-free concentrate (book family guide)") | MISSING |
| CAT-0298 | Oud Kuwait 1st | "resinous oud, smoke and dry woods" | 100g–10kg | ₹3,000 | 3,000 / 7,000 / 11,000 / 20,000 | YES | MISSING |
| CAT-0314 | Oudh Omani | "resinous oud, smoke and dry woods" | 100g–10kg | ₹1,000 | 1,000 / 2,100 / 4,100 / 8,000 | YES | MISSING |

Source for all three: owner-supplied `Arees-Fragrance-Book.html` via `seo/inputs/catalogue.csv`, status `CONFIRMED FROM BOOK`, brand=Arees Oils, line=fragrance oil. Family guide confirms alcohol-free concentrate; `confirmed_claims` = "alcohol-free concentrate (book family guide)".  
**MISSING (do not invent):** stock, blends/GC-MS/purity certificates, reviews, awards, fixed lead times, any halal/natural/skin-safe claim. Prices are catalogue tiers only — do not quote other numbers.

## 5. Internal links in/out, image/alt needs, schema needs
- **Links in:** homepage `/`, `/wholesale`, `/hikma-exports`, `/guides/attar-vs-perfume-oil`, `/guides/oud-perfume-guide`.
- **Links out:** `/wholesale`, `/hikma-exports`, `/guides/oud-perfume-guide`, `/guides/wholesale-attar-buying-guide`, `/contact`.
- **Images/alt:** use only the three catalogue Cloudinary images (CAT-0301/0298/0314). Suggested alt: "Arees Oils Oudh fragrance oil — 100 g bulk tier"; descriptive, English. No competitor images. Rendered alt coverage `MISSING` (AUD-2026-12-04-010) — verify before claiming.
- **Schema:** FAQPage for "what are these oils" / "bulk tiers"; Product/ItemList markup only with catalogue-confirmed prices and no stock/review/aggregateRating; preserve existing JSON-LD helpers (AUD-008).

## 6. Expected measurement
- **GSC** (`tools/gsc/report.js --dimension query,page`): watch "dpg oil for attar", "honey oudh", "oud fragrance", "bulk fragrance oil suppliers India" on `/categories/fragrance-oils` (first three are measured 0-click queries per KS-2026-12-05-028/029/030; the supplier query is untested). Success = clicks appear and index status moves from "Discovered – currently not indexed" — **check only, never Request indexing**.
- **GA4:** `screenPageViews` / `totalUsers` for `pagePath=/categories/fragrance-oils`.
