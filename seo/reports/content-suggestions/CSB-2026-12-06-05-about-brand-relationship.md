DRAFT — not published

# Content brief CSB-2026-12-06-05 — About page: Arees / Dahab / Hikma Exports relationship

**Date:** 2026-12-06  
**Status:** DRAFT — not published. No live content was edited, no page created, nothing published.  
**Priority:** High — owner priority: brand/entity clarity.  
**Approval:** Copy/schema (including P-020 Chennai-only wording fix) require owner approval. This is a brief only.

## 1. Target existing URL
`https://www.areesperfumes.in/about` — update this existing page only (page-plan P-020). It is a citation-worthy page for ownership/logo questions (GEO-024) but currently **breaches Chennai-only wording**: Google made a text-fragment link on "businesses from Mannadi, George Town" (SERP-20261206-002, SERP-20261205-010; AUD-2026-12-04-002). Do **not** create a new relationship page and do not change the URL.

## 2. Main buyer question and search intent (with source)
- **"How do Arees, Dahab and Hikma Exports relate?" / "Is Hikma Perfumes a separate company?"** — informational entity/ownership intent. Sources: AEO-004; AEO-002/003; GEO-003/004/024; KS-2026-12-05-009 "hikma exports" on `/about` 1c/22i/pos 5.68; SERP-20261206-002 `/about` #2 for "Hikma Exports" (up from #4 on 2026-12-05) — so this page is a live entity answer surface and must be precise.
- **Wording guardrail:** public copy must be Chennai-only; never "Mannadi"/"George Town"/"Moore Street" in descriptions, posts or page copy (rules line 25; GEO-017). Keep the structured PostalAddress contact field untouched (GEO-020).
- **Do not adopt** directory claims (addresses, 1997 founding year, phone numbers) seen in SERP-20261206-003/004 — untrusted third-party data (GEO-016/018/021, rule 8).

## 3. Answer-first opening and outline (draft skeleton for seo-writer)
**Answer-first opening (draft):** "Arees Perfumes and Dahab are separate retail fragrance brands under Hikma Exports, the Chennai parent company. Hikma Perfumes is the wholesale and export identity used by that same business; Hallmark of Excellence is the trade name on our logo, not a separate parent company."

**Sections (4):**
1. The group at a glance — answer-first paragraph above; Chennai-only wording.
2. Arees Perfumes and Dahab — the two retail brands, each with its own product pages; link `/brand/arees`, `/brand/dahab`, `/categories/roll-on-attars`.
3. Hikma Exports / Hikma Perfumes — the wholesale and export desk; link `/hikma-exports`, `/wholesale`. Same business, not a competing parent (GEO-003).
4. Hallmark of Excellence — logo trade-name clarification only; keep out of `parentOrganization` (GEO-004). No founding-year claim (`MISSING`, GEO-021).

## 4. Exact product/entity facts (source)
| Fact | Value | Source |
|---|---|---|
| Parent / retail brands | Hikma Exports parent; Arees Perfumes + Dahab retail brands | owner confirmation; AEO-004; GEO-005 |
| Hikma Perfumes | wholesale/export identity of Hikma Exports; not a separate company | GEO-003; AEO-003 |
| Hallmark of Excellence | logo trade name, not a separate parent | GEO-004; live `/about` FAQ |
| Arees 8 ml / Dahab 6 ml roll-ons | `alcohol_free_confirmed=YES`; stock `MISSING` | CAT-0001–CAT-0080, `seo/inputs/catalogue.csv` |

**MISSING / do not invent:** founding year ("30 years" on site vs "1997" third-party — GEO-021), any award/certificate/review, stock, phone-number resolution between listings (GEO-018), corrected wholesale-desk hours (GEO-019). Do not repeat "Mannadi/George Town" wording.

## 5. Internal links in/out, image/alt needs, schema needs
- **Links in:** homepage `/`, `/hikma-exports`, `/wholesale`, `/contact`.
- **Links out:** `/hikma-exports` (primary entity target), `/wholesale`, `/brand/arees`, `/brand/dahab`, `/categories/roll-on-attars`, `/contact`. Avoid linking any designer-named product page (AUD-2026-12-04-008).
- **Images/alt:** managed brand/logo imagery only; alt text descriptive, English; no competitor images. Rendered image/alt inventory `MISSING` (AUD-2026-12-04-010).
- **Schema (approval-gated — flag, do not implement here):** `parentOrganization` remains Hikma Exports; Hallmark of Excellence stays out (GEO-004); FAQPage for the relationship question; `knowsAbout` owned entity names (GEO-028); Chennai-only wording in public fields (GEO-017). Phones/address fields untouched pending owner confirmation (GEO-010/018/020).

## 6. Expected measurement
- **GSC** (`tools/gsc/report.js --dimension query,page`): watch "hikma exports" on `/about` (baseline 1c/22i/pos 5.68) and brand-relationship queries; success = CTR up and no locality text-fragment reappearing in SERPs.
- **GA4:** `screenPageViews` / `totalUsers` for `pagePath=/about`.
- Verify SERP snippets for "Mannadi" removal after any approved deploy — no live edit by this agent.
