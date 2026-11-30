# Strong SEO implementation plan — 2026-11-30

Prepared from the audit, GSC/GA4 data, the confirmed catalogue, competitor research and the Google Business Profile fixes. **No website code or live content was changed.** Public copy uses "Chennai" only, per owner instruction. English only; wholesale/export priority.

## 1. Fix visibility blockers first (from `/audit`)

| ID | Action | Owner approval needed? |
|---|---|---|
| AUD-004 | Verify raw vs rendered HTML parity, sitemap inclusion and internal links for `/product/sumaiya` and `/categories/roll-on-attars` (GSC: discovered, not indexed). No Indexing API calls. | No — read-only investigation |
| AUD-005 | Confirm which platform serves production; make `/categories/10`, `/1`, `/3` return 301 to canonical slugs or `noindex`. GA4 showed 260/110/43 pageviews on aliases. | **Yes** — code/config change |
| AUD-006 | Confirm the `/categories/Roll on` → `fancy-attar-bottles` canonical mapping before any URL change. | **Yes** if changed |

## 2. First content batch — improve existing pages, no new pages

Proposed rows in `seo/data/page-plan.csv` (all `planned`, awaiting owner approval):

| ID | Page | Main query | Why |
|---|---|---|---|
| P-001 | `/hikma-exports` | perfume exporters in india | Measured query pos 2.5 but only 2 impressions; high business value. Add verified export countries, MOQ tiers, GST/IEC documents, written quotation process. |
| P-002 | `/wholesale` | perfumes wholesale | Measured pos 15.8 with 8 impressions; add confirmed MOQ/bulk tiers from the fragrance book and clear contact paths. |
| P-003 | `/guides/roll-on-attar-guide` | how long does 6 ml attar last | Measured pos 7.5 with 10 impressions; answer-first section grounded in confirmed roll-on facts, no invented longevity. |

**Next gate:** owner sets the chosen rows to `approved_to_write`; then `/write <id>` creates drafts in `seo/drafts/`, `/review <id>` checks them, and only after a separate approval may a person with edit rights publish.

## 3. On-page rules for every draft

- One main intent per page; one H1; unique title and meta description; stable canonical.
- Facts only from `seo/inputs/catalogue.csv` (401 rows) with a `Sources` block. **Stock is `MISSING` for all rows — never state stock.**
- Alcohol-free only for confirmed rows (369: roll-ons and oils); luxury/bakhoor/packaging/face wash remain `MISSING`. No natural/halal/skin-safe/medical claims.
- Prices and variants must match the visible page; no SKU/GTIN/rating invention.
- Descriptive image alt text from catalogue notes; crawlable links to exact products/categories.
- Structured data only where it matches visible verified content; FAQ only when it helps readers.
- No keyword stuffing, doorway pages, city variants, designer/third-party brand targeting, Tamil/Hindi pages, or copied competitor text/images.

## 4. Internal linking map

- Homepage → `/categories`, `/brands`, `/wholesale`, `/hikma-exports`.
- Category/brand pages → matching products and `/wholesale` for bulk enquiries.
- Guides → exact products and categories; product pages → brand/category breadcrumbs and related products in the same family.
- Vary anchor text naturally; keep all links crawlable `<a href>`.

## 5. Google Business Profile alignment

- Description pending edit now uses **"From Chennai" only** — no locality detail. Verify which pending entry becomes live after Google review.
- Website pending edit restores the **homepage** `https://www.areesperfumes.in/` — customers go to the main site. Verify after review.
- **Hours still need owner decision:** Google shows Mon–Sat 10:00–20:00; confirmed shop is 10:00–21:30 and wholesale desk 09:00–21:30.
- Only 4 Google reviews — request honest reviews via "Ask for reviews", no incentives.
- Add genuine exterior/product photos only (Google recommends this); do not use stock or competitor images.
- Consider product/service listings with catalogue-confirmed prices only; verify category before changing "Exporter".
- Keep NAP consistent across site, GBP, IndiaMART, Justdial and Tradeindia; the Volza snippet address remains unverified.

## 6. Measurement

- Compare equal 28-day GSC periods; allow ~4 weeks after a change before judging.
- Watch positions 11–20 only where impressions are sufficient; here most are low, so avoid over-reaction.
- Track `generate_lead` and `purchase` events in GA4; do not claim causality without evidence.
- Use GSC's Generative AI performance report separately from classic organic results; ignore `llms.txt`-style "GEO hacks" per Google's official guidance.

## 7. Explicitly not done

No code edits, no publish, no sitemap submission, no paid calls, no schedule, no review solicitation, no photo upload, no category change, no hours change, no ranking promises.
