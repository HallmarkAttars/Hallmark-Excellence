# SEO / AEO / GEO agent baseline — 2026-12-04

Evidence run: local stdlib crawler + already-configured read-only GSC/GA4 CLIs. No packages installed, no paid API, no live change.

## 1. Crawl evidence

Folder: `seo/data/crawls/crawl-20261204T164419Z/`

| Metric | Value |
|---|---|
| Sitemap URLs discovered | 439 |
| Pages crawled | 30 (limit reached, queue not exhausted) |
| Internal links extracted | 341 |
| HTTP status | all 200 in sample |
| Blocked by robots.txt | 0 |
| Technical issues flagged | 0 |
| Missing title / description / canonical / H1 | 0 / 0 / 0 / 0 |
| Images missing alt (sum over sample) | 0 — **vacuous**: 0 `<img>` elements were detected in the static HTML of all 30 pages, so alt text was never actually tested. Alt coverage is `MISSING`/unverified. |
| JSON-LD scripts found (sum) | 71 (static `<script>` tags only, not a rendered-DOM audit) |

This is consistent with the existing audit row AUD-008: raw HTML already carries unique titles, canonicals, `index,follow`, one H1, descriptions and JSON-LD on sampled pages. **Do not invent technical problems.** Limitation: static HTML only; JavaScript-rendered content and actual Google indexing were not evaluated by this crawl. Coverage was **30 of 439 sitemap URLs (~6.8%)** — the queue was not exhausted, so `issues.csv = 0` says nothing about `/shop`, `/wholesale`, `/hikma-exports` or any `/product/*` page.

Independent verification by `seo-crawl` (2026-12-04) recomputed every count from `pages.csv` and confirmed 30/30 status 200, no blank title/description/canonical/H1, 341 links, empty `issues.csv` and empty `blocked.csv`. It flagged that the alt-text figure is vacuous because no `<img>` elements appeared in the raw HTML — alt coverage must not be claimed as a pass.

## 2. Search Console (real data, 28 days: 2026-11-06 → 2026-12-03)

Source: `tools/gsc/reports/gsc-2026-12-04-28d-query+page.csv` (read-only CLI).

| Query | Clicks | Impr. | CTR | Pos | Landing page |
|---|---|---|---|---|---|
| arees attar | 14 | 90 | 15.6% | 1.7 | `/` |
| arees perfume | 11 | 116 | 9.5% | 1.9 | `/` |
| hikma exports | 6 | 65 | 9.2% | 7.3 | `/` |
| arees | 4 | 199 | 2.0% | 3.4 | `/` |
| hikma exports | 3 | 45 | 6.7% | 4.8 | `/wholesale` |
| hikma exports | 2 | 45 | 4.4% | 5.1 | `/hikma-exports` |
| bakhoor fragrance | 1 | 115 | 0.9% | 11.2 | `/guides/bakhoor-guide` |
| bakhoor in tamil | 1 | 13 | 7.7% | 8.0 | `/guides/bakhoor-guide` |
| javadhu oil | 1 | 49 | 2.0% | 11.2 | `/product/javadhu-2` |

Observations: brand queries dominate; `hikma exports` impressions are split across three URLs (`/`, `/wholesale`, `/hikma-exports`) — a possible cannibalisation/entity-clarity issue to investigate, not proof of a penalty. Bakhoor guide has high impressions with low CTR — an AEO answer-block opportunity.

## 3. GA4 (real data, 7 days, read-only)

Property 559874541 readable. Users 129, new users 116, sessions 170, pageviews 855, events 1,658. Funnel: `view_item` 169, `add_to_cart` 28, `begin_checkout` 11, `purchase` 3, `generate_lead` 14. Standard reporting has a processing lag.

## 4. AEO / GEO finding from crawl evidence

**Chennai-only wording concern on live public copy** (owner rule: public descriptions/posts must refer to Chennai only, never "Moore Street, Mannadi"):

The verbatim banned string "Moore Street, Mannadi" is **absent**, so this is not a proven literal breach — but "Mannadi" appears in **5 public-facing SEO fields across 3 URLs**:

| URL | Field | Exact crawled value |
|---|---|---|
| `/attar-perfume-shop-south-india` | title | `Attar Shop in Chennai \| Mannadi, George Town \| Arees Perfumes` |
| `/attar-perfume-shop-south-india` | description | `Attar shop in Mannadi, George Town, Chennai for alcohol-free attars, oud, bakhoor and roll-on perfume oils. Retail and wholesale, delivered across South India.` |
| `/contact` | description | `Contact Arees Perfumes in Mannadi, George Town, Chennai for retail orders, wholesale enquiries and fragrance consultations.` |
| `/guides/buy-attar-chennai` | title | `Where to Buy Attar in Chennai \| Arees Perfumes, Mannadi` |
| `/guides/buy-attar-chennai` | description | `A local guide to buying attar in Chennai, including what to look for, retail versus wholesale, visiting the Mannadi store and testing fragrance on skin.` |

- Evidence: `seo/data/crawls/crawl-20261204T164419Z/pages.csv` (live HTTP, not local code). `/contact` title itself is clean; only its description is affected.
- Also flagged for review (**never expand**): `links.csv` contains third-party/designer-named product targets such as `/product/gucci-floral`, `/product/tom-ford-tobacco-vanilla`, `/product/ysl-homme-eu` and `/product/lacoste`. Their titles/descriptions are `MISSING` from this crawl because those pages were not visited.
- Local code already contains the approved fix (P-018–P-020), but those files are **uncommitted and not deployed**. This is a deployment gap, not a code gap.

## 5. Top 10 priority actions (evidence-backed, no invented metrics)

| # | Action | Evidence | Type |
|---|---|---|---|
| 1 | Deploy the approved P-018–P-020 local fixes so Chennai-only copy reaches live pages | crawl pages.csv + local patch | AEO/GEO |
| 2 | Clarify `hikma exports` target page — three URLs share impressions | GSC 28d query+page | SEO |
| 3 | Add answer-first block "What is Hikma Exports?" to `/hikma-exports` | brand SERP analysis, GSC | AEO |
| 4 | Add answer-first block "What is Arees Perfumes?" to homepage | GSC brand queries | AEO |
| 5 | Add `/about` relationship block (Arees / Dahab / Hikma Exports / trade name) | brand ambiguity | GEO |
| 6 | Verify `sameAs` only to confirmed owned profiles; Instagram is `hikma_exports` | social profile audit | GEO |
| 7 | Improve bakhoor guide snippet — 115 impressions, 0.9% CTR | GSC 28d | AEO |
| 8 | Watch `/guides/bakhoor-guide`, `/categories/fragrance-oils`, `/categories/roll-on-attars` indexing | prior GSC report | SEO |
| 9 | Re-check legacy alias 301s after host deploy (`/categories/10`, `/categories/1`, `/categories/Roll on`) | prior GA4 report | SEO |
| 10 | Add the five confirmed social links in the Instagram mobile app | profile audit | GEO |

Actions 1, 6 and 10 need owner action/approval. No code, sitemap, schedule or deployment change was made by this run.

## 6. Agent system state

New V2 agents created: `seo-aeo`, `seo-geo`, `seo-crawl`; `seo-lead` allow-list extended. All are model-agnostic (no `model` field), free-only, read-only except their own CSV/report outputs. Full system guide: `seo/docs/SEO_AGENTS.md`. The agents become callable after the next OpenCode session reload.

No rankings, volumes, backlinks, reviews or product facts were invented. No credentials were opened or printed.
