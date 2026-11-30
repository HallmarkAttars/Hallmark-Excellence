# Consolidated SEO / AEO / GEO program — website + Google Business Profile

Date: 2026-11-30. Prepared from the audit, GSC/GA4 data, the confirmed catalogue/fragrance book, competitor research and the live profile.

**Ground rule:** Google states AEO and GEO are not separate disciplines: optimizing for generative AI search is optimizing for search. Foundational SEO + unique, useful content is the work. No `llms.txt`, content "chunking", special schema, inauthentic mentions or ranking promises.

## 1. What is already live (verified today)

### Website
- `/hikma-exports`: title "Perfume Exporter in Chennai | Hikma Exports & Hikma Perfumes"; meta description live; "From Chennai" wording; Saudi Arabia added; no locality in body.
- `/wholesale`: title "Perfume & Attar Wholesale in Chennai | Hikma Exports"; live tiers/MOQ copy; Saudi Arabia added; no locality in body.
- `/guides/roll-on-attar-guide`: new title/meta; answer-first "How Long Does a 6ml Roll-On Last?"; scent-family section; no fixed longevity claim.
- All three return HTTP 200; canonicals and JSON-LD preserved; 712 tests and production build passed before the push.

### Profile
- Description live with corrected "From Chennai" wording.
- Website field live as homepage `https://www.areesperfumes.in/`.
- Hours kept at current Mon–Sat 10:00–20:00, Sunday closed (owner decision).
- Categories: Exporter (primary) + Import Export Company, Perfume store, Perfume Exporter.
- Services corrected: "Textiles exporters" → "Perfume and attar export"; "Oudh Attars, Designer Perfumes etc" → "Attars and fragrance oils".
- Official review link obtained: `https://g.page/r/CXRI4-y2F677EBM/review` (not sent by agent).

## 2. SEO — remaining priorities (owner approval needed where noted)

| Priority | Action | Approval |
|---|---|---|
| High | AUD-004: product and category URLs "Discovered – currently not indexed". Check raw vs rendered HTML parity, sitemap inclusion and internal links. No Indexing API. | Read-only, can do now |
| High | AUD-005: `/categories/10`, `/1`, `/3` return 200 + `index,follow` despite 301 rules; GA4 showed 260/110/43 pageviews. Make them 301 or noindex on the serving platform. | **Yes** — code/config |
| Low | AUD-006: verify `/categories/Roll on` canonical to `fancy-attar-bottles` is intentional. | **Yes** if changed |
| Medium | Improve product pages with unique catalogue notes, accurate price/variant schema, descriptive alt text. Never state stock; alcohol-free only on 369 confirmed rows. | **Yes** for code |
| Medium | Core Web Vitals: use GSC/CrUX field data; label lab data as lab. No invented scores. | Read-only |
| Medium | Merchant Center is a separate workstream (product IDs, availability, prices, shipping, returns, feed approval) needing account access. | Owner access |

## 3. AEO — make answers easy to find and verify

1. **Answer-first sections** on pages targeting questions. Done for the roll-on guide; next candidates from existing pages: `what is bakur` (bakhoor guide), `how to choose attar`, `attar vs perfume oil`, `how long does 6 ml attar last` (already done).
2. **Visible Q&A only** where it helps readers; FAQ structured data must mirror visible text. FAQ schema is not a rich-result trick.
3. **Answer in initial HTML** — the storefront's prerendered fallback already puts copy in raw HTML; verify each new page keeps that parity.
4. **Facts with sources**: every claim traces to the catalogue, fragrance book or owner confirmation. Mark unknown as `MISSING`; no medical/halal/skin-safe claims without confirmation.
5. **Measure** with GSC's Generative AI performance report separately from classic organic; a one-time AI citation is not a measurement.

## 4. GEO — do the SEO fundamentals, not hacks

1. **Non-commodity content:** our differentiators are Chennai retail + wholesale, Arees/Dahab, 8ml/6ml, 100g–10kg oils, private label, GST/IEC, confirmed export markets. Write from that first-hand material only.
2. **Entity consistency:** Organization / LocalBusiness / WebSite / sameAs facts consistent between site, GBP, IndiaMART, Justdial and Tradeindia. Volza address discrepancy remains owner-unverified.
3. **Crawlable structure:** stable URLs, semantic headings, internal links, crawlable `<a href>`, accurate canonicals, indexed pages.
4. **Agent-friendly pages:** clear product data, stable DOM, accessible content, accurate price/availability — useful to browser agents without special markup.
5. **Ignore:** `llms.txt` (Google ignores it), chunking, rewriting only for AI, buying mentions.

## 5. Next content batch (page-plan, max 5, needs approval)

Currently `review_passed`/`approved_to_publish` rows P-001–P-003 are published to code. Proposed next rows (not created yet):

| Idea | Existing page to improve | Measured evidence |
|---|---|---|
| bakhoor guide answer section | `/guides/bakhoor-guide` | `what is bakur` 4 impressions, pos 7.3 |
| javadhu oil product improvement | `/product/javadhu-2` | `javadhu oil` 30 impressions, pos 11.9 |
| attar vs perfume oil | `/guides/attar-vs-perfume-oil` | topic fit, untested volume |
| how to choose attar | `/guides/how-to-choose-attar` | topic fit, untested volume |

No new city/designer-name pages. English only.

## 6. Profile strengthening — remaining

- Add **genuine exterior/product photos** (Google recommends an exterior photo); never use stock or competitor images.
- Share the review link with real satisfied customers; no incentives or rating instructions.
- Keep recent factual posts linked to matching site pages.
- Do not change accessibility/amenity "No" attributes without verified facts.
- Monitor profile Performance and GSC/GA4 together.

## 7. Measurement

Equal 28-day GSC periods; allow ~4 weeks after a change; watch positions 11–20 only where impressions are sufficient. Track GA4 `generate_lead` and `purchase`. No causality claims without evidence. No sitemap submission or Indexing API without separate approval.

## 8. Explicitly not done

No ranking/traffic promise, no paid data, no publishing beyond approved rows, no deploy beyond the already-pushed commit, no schedule, no fake reviews, no third-party brand targeting, no Tamil/Hindi pages.
