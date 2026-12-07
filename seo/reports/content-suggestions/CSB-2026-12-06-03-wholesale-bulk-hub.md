DRAFT — not published

# Content brief CSB-2026-12-06-03 — Wholesale hub: bulk/export answer-first buying section

**Date:** 2026-12-06  
**Status:** DRAFT — not published. No live content was edited, no page created, nothing published.  
**Priority:** High — owner priority: wholesale/export.  
**Approval:** Content/copy changes require owner approval and a person with edit rights. This is a brief only.

## 1. Target existing URL
`https://www.areesperfumes.in/wholesale` — update this existing landing page only. It is already the target for most wholesale queries (KS-2026-12-05-011/012/013, KS-2026-12-06-005/006) and is a citation-worthy page for MOQ/pack sizes (GEO-023). Do **not** create a new "bulk supplier" page — the need is already served here.

## 2. Main buyer question and search intent (with source)
- **"Where can I buy perfume/attar in bulk?" / "what is the minimum order?"** — commercial investigation intent. Sources: KS-2026-12-05-011 "perfumes wholesale" 2c/7i/pos 15.43; KS-2026-12-05-012 "wholesale perfume" 2c/2i/pos 14.0; KS-2026-12-05-013 "attar bulk" 1c/2i/pos 4.5; KS-2026-12-06-005 "perfume bulk wholesale" 0c/2i/pos 8.0; KS-2026-12-06-006 "wholesale perfume shop in chennai" 0c/3i/pos 10.0; KS-2026-12-05-031/032 (attar/perfume wholesale in Chennai); AEO-016 (MOQ), AEO-017 (samples), AEO-021 (lead time), AEO-022 (private label), AEO-009 (packaging).
- **Untested topic/gap only (no volume estimated):** KS-2026-12-05-039 "wholesale attar suppliers Chennai"; KS-2026-12-06-018 "attar exporters Chennai bulk perfume oil wholesale suppliers" (SERP observed `/wholesale` and `/hikma-exports`). Label `SAMPLE`/untested — do not treat as measured demand.
- **SERP gap 2026-12-06:** SERP-20261206-016 "perfumes wholesale" AIO cites Parrys/Choolaimedu third parties, not our domain; GSC 28d 2c/9i/pos 12.9 for `/wholesale`. Do not copy competitor text or adopt their claims (designer-inspired lots flagged — rule 4).

## 3. Answer-first opening and outline (draft skeleton for seo-writer)
**Answer-first opening (draft):** "Hikma Exports supplies attars, oud and fragrance oils, bakhoor, roll-on perfumes and packaging to trade buyers from Chennai. Loose oils start at 100 g and branded Arees/Dahab roll-on packs start at 6 pieces per brand; pricing is confirmed in a written quotation."

**Sections (5):**
1. Minimum orders and bulk tiers — 100 g loose; 6-piece branded packs; catalogue tier columns; **no stock claim**.
2. Product ranges — Arees 8 ml roll-ons, Dahab 6 ml roll-ons, Arees Oils 100 g–10 kg, Arees Bakhoor 50 g, packaging; link to the relevant category pages.
3. Packaging supply — glass roll-on bottles, canter and spray bottles; 6 ml glass roll-on bottle at catalogue-confirmed rate.
4. Private label, events and export — own-brand orders reviewed per order (AEO-022); confirmed destinations; GST/IEC (numbers `MISSING`); link `/hikma-exports`.
5. Buyer FAQ — samples (policy `MISSING`, ask Chennai desk, no free-sample promise — AEO-017), lead time (written quotation — AEO-021), what to send in an enquiry (AEO-020).

## 4. Exact product facts (catalogue row / source)
| Fact | Value | Source |
|---|---|---|
| Arees roll-on attars | 8 ml; MRP ₹50–60, max bulk ₹43; `alcohol_free_confirmed=YES`; stock `MISSING` | CAT-0001–CAT-0043, `seo/inputs/catalogue.csv` (owner book) |
| Dahab roll-on attars | 6 ml; MRP ₹40, max bulk ₹36; `alcohol_free_confirmed=YES`; stock `MISSING` | CAT-0044–CAT-0080 |
| Loose fragrance oils | 100 g–10 kg tier column; e.g. Oudh ₹2,000 (tiers 2,000/5,000/10,000/20,000); Oud Kuwait 1st ₹3,000; Oudh Omani ₹1,000; `alcohol_free_confirmed=YES` (book family guide) | CAT-0301, CAT-0298, CAT-0314 |
| Arees Bakhoor | 50 g, six scents, MRP ₹220 / max bulk ₹180; **alcohol-free `MISSING` — never claim** | CAT-0085–CAT-0090 |
| 6 ml glass roll-on bottle | ₹6.00/pc; 60 pcs ₹360 → 600 pcs ₹5.50/pc; `alcohol_free_confirmed=MISSING` | CAT-0093 |
| MOQ / desk hours / GST-IEC | 100 g, 6 pieces per brand; written quotation; GST + IEC held; numbers `MISSING`; wholesale desk hours unconfirmed (GEO-019) | `content.js` WHOLESALE/HIKMA_EXPORTS via AEO-016/018/019/021; owner rules line 18 |

**MISSING (do not invent):** stock on every row, sample policy, fixed lead times, GST/IEC numbers, certificate/award/review claims, bulk tiers for bakhoor. Bakhoor is **never** alcohol-free; no medical, natural or halal claims.

## 5. Internal links in/out, image/alt needs, schema needs
- **Links in:** homepage `/`, `/hikma-exports`, `/about`, `/contact`, `/categories/fragrance-oils`, `/categories/bakhoor`, `/guides/wholesale-attar-buying-guide`.
- **Links out:** `/hikma-exports` (canonical entity target), `/categories/fragrance-oils`, `/categories/roll-on-attars`, `/categories/bakhoor`, `/guides/private-label-perfume-guide`, `/contact`.
- **Images/alt:** use only catalogue Cloudinary images (e.g. CAT-0093 packaging, CAT-0301/0298/0314 oils); alt text descriptive and English, e.g. "6 ml glass roll-on bottle — Arees Packaging". No competitor images. Rendered alt coverage `MISSING` (AUD-2026-12-04-010) — verify before claiming.
- **Schema:** FAQPage for MOQ/samples/lead-time questions (with `MISSING`-safe answers); Product markup only with catalogue-confirmed prices and no stock/review/aggregateRating. Existing JSON-LD helpers are a verified strength (AUD-008/011) — preserve, do not replace.

## 6. Expected measurement
- **GSC** (`tools/gsc/report.js --dimension query,page`): watch "perfumes wholesale", "perfume bulk wholesale", "wholesale perfume shop in chennai", "attar bulk", "perfume exporters in india", "attar wholesale in chennai" on `/wholesale`. Baselines: "perfumes wholesale" 2c/7i/pos 15.43; "perfume bulk wholesale" 0c/2i; 28d 2c/9i/pos 12.9 (SERP-20261206-016). Success = clicks up and average position improving from the mid-teens.
- **GA4:** `screenPageViews` / `totalUsers` for `pagePath=/wholesale`; watch for enquiries via existing contact flow (no new event invented).
- Do not request indexing or resubmit a sitemap (AUD-2026-12-04-006).
