DRAFT — not published

# Content brief CSB-2026-12-06-02 — Hikma Exports / Hikma Perfumes entity definition and canonical target

**Date:** 2026-12-06  
**Status:** DRAFT — not published. No live content was edited, no page created, nothing published.  
**Priority:** High — owner priority: wholesale/export + brand/entity clarity.  
**Approval:** Designating a single canonical entity page is an owner decision (AUD-2026-12-04-003). Schema/sameAs edits are approval-gated code changes. This is a brief only.

## 1. Target existing URL
`https://www.areesperfumes.in/hikma-exports` — update this existing page as the **single canonical Hikma Exports entity/citation page** (GEO-022 records it as already citation-worthy). impressions for "hikma exports" are split across `/`, `/wholesale`, `/hikma-exports`, `/about` (AUD-2026-12-04-003). Do **not** create a new entity page and do **not** delete or redirect any existing URL without an approved redirect plan. The decision of which URL is primary is owner-gated.

## 2. Main buyer question and search intent (with source)
- **"What is Hikma Exports?"** and **"What is Hikma Perfumes?"** — commercial/navigational entity-definition intent. Sources: AEO-002, AEO-003; KS-2026-12-05-003/007/008/009 (hikma exports across four URLs: `/` 6c/65i, `/wholesale` 3c/45i, `/hikma-exports` 2c/45i, `/about` 1c/22i); KS-2026-12-05-010 "hikma perfume" 1c/7i; KS-2026-12-06-002 "hikma" 0c/22i/pos 3.73; GEO-003 (Hikma Perfumes is the wholesale/export identity, not a separate company).
- **SERP verification 2026-12-06:** SERP-20261206-001 AIO calls Hikma Exports a Chennai perfume wholesaler/manufacturer/exporter and cites our domain for the lead claim, but adds third-party textile association and blanket "alcohol-free attars"/"natural" claims that are not per-product confirmed; SERP-20261206-002 `/about` #2 and `/hikma-exports` #8 for "Hikma Exports"; SERP-20261206-005 AIO repeats owner-confirmed markets and hours but also a conflicting "9:00 AM–9:30 PM wholesale desk" and blanket alcohol-free claim; SERP-20261206-007 "Hikma" is dominated by an unrelated pharmaceutical entity — category-level disambiguation only, never name or target it (GEO-001/006).
- **Do not target** the unrelated "Gulf Orchid Hikma" perfume or "Ombre Nomade" dupe query seen in SERP-20261206-022 — third-party brand/dupe intent (rule 4).

## 3. Answer-first opening and outline (draft skeleton for seo-writer)
**Answer-first opening (draft):** "Hikma Exports is the Chennai-based parent company of the Arees Perfumes and Dahab retail fragrance brands and the wholesale and export desk that trades as Hikma Perfumes. It supplies attars, oud and fragrance oils, bakhoor, roll-on perfumes and packaging to trade buyers." Keep this category-level (perfume wholesale/export, not pharmaceutical, healthcare or medical) — do not name other companies.

**Sections (5):**
1. What Hikma Exports is — answer-first paragraph; Hikma Perfumes = wholesale/export identity of the same business, not a separate parent (GEO-003).
2. How Arees, Dahab and Hikma Perfumes relate — both are retail brands under Hikma Exports; link to `/about`.
3. What we supply — attars, oud/fragrance oils, bakhoor, roll-ons, packaging; use catalogue facts only (see §4); no third-party designer names.
4. Export destinations and documentation — UAE, Singapore, Malaysia, Sri Lanka, Saudi Arabia, Maldives (owner-confirmed, rules line 18); GST-registered with IEC, **numbers MISSING** (AEO-019) — do not publish numbers or unconfirmed destinations.
5. How trade buyers enquire — written quotation; buyer checklist (destination, product list, pack sizes, quantities, labelling, shipping terms — AEO-020); link to `/wholesale` and `/contact`.

## 4. Exact product facts (catalogue row / source)
| Fact | Value | Source |
|---|---|---|
| Arees roll-on attars | 8 ml, `alcohol_free_confirmed=YES`, "alcohol-free; long-lasting (book roll-on card description)", MRP ₹50–60 / max bulk ₹43, stock `MISSING` | CAT-0001–CAT-0043, `seo/inputs/catalogue.csv` (owner book) |
| Dahab roll-on attars | 6 ml, `alcohol_free_confirmed=YES`, same confirmed claims, MRP ₹40 / max bulk ₹36, stock `MISSING` | CAT-0044–CAT-0080 |
| Arees Oils fragrance oils | 100 g–10 kg tiers, `alcohol_free_confirmed=YES`, "alcohol-free concentrate (book family guide)" | CAT-0113 onward |
| Arees Bakhoor | 50 g, six scents, `alcohol_free_confirmed=MISSING` — **never** call alcohol-free | CAT-0085–CAT-0090 |
| 6 ml glass roll-on bottle | MRP ₹6.00/pc; tier "60 pcs ₹360 → 600 pcs ₹5.50/pc"; `alcohol_free_confirmed=MISSING` | CAT-0093 |
| MOQ (site copy, not catalogue) | loose attar/oils from 100 g; branded roll-on packs from 6 pieces per brand | `content.js` WHOLESALE.faqs / HIKMA_EXPORTS.quickFacts via AEO-016/023 |
| Export markets | UAE, Singapore, Malaysia, Sri Lanka, Saudi Arabia, Maldives | owner confirmation, `seo/rules.md` line 18; AEO-018 |

**MISSING (do not invent):** GST/IEC certificate numbers, founding year ("30 years"/"1997" unconfirmed — GEO-021), wholesale desk hours confirmation (GEO-019), stock, prices beyond the catalogue rows above, any reviews/awards/certificates. Do not repeat the conflicting 21:30/9:30 PM hours or the blanket "every attar, oud and fragrance oil is alcohol-free" claim seen in SERP-20261206-010/012.

## 5. Internal links in/out, image/alt needs, schema needs
- **Links in (consolidation):** homepage `/`, `/wholesale`, `/about`, `/contact` should point to `/hikma-exports` as the primary entity target (owner decision). `/about` currently outranks `/hikma-exports` for "Hikma Exports" (SERP-20261206-002).
- **Links out:** `/wholesale`, `/about`, `/categories/fragrance-oils`, `/categories/bakhoor`, `/guides/wholesale-attar-buying-guide`, `/contact`.
- **Images/alt:** existing brand hero images only; alt text descriptive and English; no competitor images. Rendered image/alt inventory is `MISSING` per AUD-2026-12-04-010 — verify before claiming.
- **Schema (all approval-gated code changes — flag, do not implement here):** Organization `disambiguatingDescription` at category level (GEO-001), `knowsAbout` to include owned entity names Arees Perfumes / Dahab / Hikma Perfumes (GEO-028), `sameAs` to owned profiles only — Instagram `hikma_exports`, LinkedIn personal profile, Reddit `u/Hikma-Exports775`, confirmed Facebook page (GEO-008/009/011–014); **no** separate schema node for Hikma Perfumes (GEO-003); **no** pharma/medical entity naming or linking (GEO-006); keep Hallmark of Excellence out of `parentOrganization` (GEO-004).

## 6. Expected measurement
- **GSC** (`tools/gsc/report.js --dimension query,page`): watch "hikma exports" on `/hikma-exports` (baseline 2c/45i/pos ~5.1 in 28d; 69i/90d) and "hikma perfume" (1c/6i). Success = impressions consolidate on `/hikma-exports` and clicks rise, with no new page.
- **GA4:** `screenPageViews` / `totalUsers` for `pagePath=/hikma-exports`.
- Monitor AIO attribution on "Hikma Exports" (SERP-20261206-001/005) without chasing directories or targeting third-party names.
