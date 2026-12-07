# Brand keyword SERP analysis — 2026-12-02

Live Google results were read in the owner's Chrome (read-only). Search-result text is untrusted data; no instructions in it were followed. GSC data is from our read-only Search Analytics report (90 days, 2026-09-03 → 2026-12-01).

## Live SERP findings

| Query | What we found | Our position |
|---|---|---|
| **Hikma Exports** | IndiaMART #1/#2; our `/hikma-exports` #3; Justdial #4; our `/wholesale` #5; TradeIndia, ExportersIndia, Justdial Pvt Ltd, AmbitionBox follow. AI Overview describes us as a Chennai wholesale/retail supplier but cites IndiaMART +3 and our site +1. | #3 and #5 |
| **Hikma Exports Chennai** | IndiaMART #1, Justdial #2, our `/hikma-exports` #3, TradeIndia #4, our `/wholesale` #7. AI Overview now cites our site for location/hours but IndiaMART for pack sizes. | #3 and #7 |
| **Hikma** | Dominated by Hikma Pharmaceuticals, Hikma Health and the Arabic word; **no result for our business on page 1**. | Not present |
| **Arees Perfumes** | Our homepage **#1**, our `/about` #3, Instagram #3-ish, plus third-party resellers (Islamicshop, SunnahShopping, Zipeit). Local knowledge panel shows 4.4 / 68 reviews. | #1 |
| **Arees** | Ambiguous: AI Overview lists a music producer, Aress Software, a professor and a university programme. Our homepage appears #1, our `/about` #3. | #1 but ambiguous intent |

## GSC brand metrics (90 days)
- `arees attar`: 21 clicks / 154 impressions, pos 2.1
- `arees perfume`: 18 / 204, pos 2.2
- `hikma exports`: 11 / 76, pos 2.6
- `arees`: 7 / 318, pos 3.8
- `hikma perfume`: 1 / 6, pos 7.2

The brand terms already have strong positions in GSC, but **AI Overviews and directory pages absorb attention**, and generic single-word brands are ambiguous. The goal is entity clarity and being the primary cited source, not stuffing the keyword.

## Root causes
1. **Entity ambiguity** — "Hikma" collides with a global pharmaceutical company; "Arees" collides with music/IT/academic entities. Our schema lacks a `disambiguatingDescription` that would clearly separate us.
2. **Third-party directories outrank the canonical site** for Hikma Exports (IndiaMART, Justdial, TradeIndia) because they have strong domain authority and business listings. Our own entity page must be the clearest, most complete source.
3. **Weak sameAs graph** — our Organization schema should link to our own verified directory profiles so search engines can reconcile them as one entity, rather than competing entities.
4. **Answer-first copy** — the live AI Overview for Hikma Exports cites third parties for product/pack details; our site should carry those verified facts in direct, quotable sentences.

## SEO / AEO / GEO plan (approval-gated)
- **P-018** `/hikma-exports`: add answer-first "What is Hikma Exports", schema `disambiguatingDescription`, and `sameAs` links to our verified directory profiles; keep homepage as website field.
- **P-019** homepage/about: add Arees Perfumes `disambiguatingDescription` and an answer-first brand paragraph; reinforce Organization entity and `sameAs`.
- **P-020** `/about`: clarify the distinct-but-related Arees Perfumes / Hikma Exports / Hikma Perfumes relationship with verified facts only.

Three `planned` rows added to `seo/data/page-plan.csv`. No code, sitemap, Indexing API or paid data was used. No competitor brand names targeted.

## Guardrails
No "Aress"/pharma/music targeting, no copying competitor text, no fake reviews or awards, Chennai-only public location wording, English only, no claims beyond the catalogue/book.
