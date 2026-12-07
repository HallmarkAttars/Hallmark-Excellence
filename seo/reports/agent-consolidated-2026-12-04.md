# Consolidated SEO / AEO / GEO agent report — Arees Perfumes — 2026-12-04

Consolidated by the session from four completed agents: `seo-crawl`, `seo-auditor`, `seo-aeo`, `seo-geo`. `seo-lead` is a primary agent and cannot be invoked as a subagent, so no fifth agent was run. All source files were read-only; all 9 rules in `seo/rules.md` were applied.

## 1. Executive summary

| Artefact | Count |
|---|---|
| Crawl sample | 30 of 439 sitemap URLs (~6.8%), 341 internal links, 0 HTTP errors, 0 crawler issues |
| `seo/data/audit.csv` | 22 rows = 8 original + **14 new** `AUD-2026-12-04-###` rows |
| `seo/data/aeo-opportunities.csv` | **25** sourced rows (AEO-001–025) |
| `seo/data/geo-entity-map.csv` | **28** rows (GEO-001–028) |
| GSC window | 28 days (2026-11-06 → 2026-12-03) and 90 days where cited |
| GA4 window | 7 days (property 559874541) |

Verified strengths (not problems): robots.txt 200 with no blocks, viewport present, self-canonicals, HTTP 200 across the sample, titles/descriptions/H1 present in raw HTML. **Do not invent technical issues.** Crawl limitation: static HTML only; the 0-missing-alt result is vacuous because **0 `<img>` elements** were found in all 30 pages, so alt coverage is unverified.

## 2. Top 10 fixes (owner priority: wholesale/export → entity clarity → indexing)

| # | ID | URL / scope | Evidence | Why it matters | Owner approval? | Validation |
|---|---|---|---|---|---|---|
| 1 | AUD-2026-12-04-002, AEO-001/002/004, GEO-005 | `/attar-perfume-shop-south-india`, `/contact`, `/guides/buy-attar-chennai`, `/`, `/hikma-exports`, `/about` | "Mannadi" in 5 SEO fields across 3 URLs; approved P-018–P-020 copy exists locally but is uncommitted/undeployed | Breaches Chennai-only public wording and delays answer-first brand blocks | **Yes** — commit/push/deploy | Re-crawl titles/descriptions; confirm no "Mannadi"; check JSON-LD |
| 2 | GEO-009, GEO-008 | `storefront/src/utils/seo.js` `sameAs` | Code still uses `aree___s`; owner-confirmed Instagram is `hikma_exports` | Wrong profile splits the entity in generators' eyes | **Yes** — website-code change | Render JSON-LD; confirm `sameAs` values |
| 3 | AUD-2026-12-04-003 | `/`, `/wholesale`, `/hikma-exports`, `/about` | 90d GSC: 8c/77i, 3c/45i, 2c/69i, 1c/22i for "hikma exports" | Impressions split across four URLs; one canonical target needed, no new pages | **Yes** — owner decision | Compare 28d after change; check single primary URL |
| 4 | GEO-008, GEO-011–014 | Organization + Hikma Exports schema | LinkedIn, Reddit, Facebook missing; Maps query URL embeds Moore St/Mannadi | Incomplete owned graph weakens entity reconciliation | **Yes** — website-code change | Validate JSON-LD `sameAs`; only owned links |
| 5 | AUD-2026-12-04-004, AEO-008 | `/guides/bakhoor-guide` | 90d 7c / 3,288i / 0.21% CTR / pos 9.55; no answer-first block | Highest untapped AEO signal; "what is bakhoor" intent in H1 but absent from title | **Yes** — draft/write | GSC CTR after title + answer block; bakhoor never called alcohol-free |
| 6 | AUD-2026-12-04-006 | `/guides/attar-storage-and-application`, `/categories/fragrance-oils`, `/categories/roll-on-attars` | "Discovered – currently not indexed"; all HTTP 200, self-canonical, index,follow, full metadata | Content/link gap, not a technical blocker | **Yes** — content change | Re-check GSC indexing status; **do not request indexing** |
| 7 | AUD-2026-12-04-008 | 41 designer-named product links from `/brands`, `/categories`, `/brand/arees`, `/brand/dahab` | Link targets e.g. `/product/gucci-floral`, `/product/tom-ford-tobacco-vanilla`, `/product/ysl-homme-eu`, `/product/lacoste` | Third-party brand targeting is prohibited | **Owner review only** — flag, never expand | Confirm each reviewed; no new URLs created |
| 8 | AUD-2026-12-04-007 | `/categories/Roll on` | 28d GA4 13 pageviews / 8 users; prepared 301 map undeployed | Legacy alias still receiving traffic | **Yes** — deploy | GA4 alias sessions after deploy |
| 9 | AUD-2026-12-04-009 | Homepage JSON-LD / FAQ | Open until 21:30 vs owner-confirmed 20:00 close | Contradicts confirmed hours | **Yes** — owner decision + code change | Rendered schema check; GBP hours unchanged |
| 10 | AUD-2026-12-04-013/014 | `/product/musk-safi`, `/guides/oud-perfume-guide` | 90d 0 clicks / 223i pos 13.85; 0 clicks / 213i pos 9.26 | Improve existing pages before proposing new ones | **Yes** — draft/write | GSC clicks/impressions; price/stock stay `MISSING` |

## 3. Deployment gap

- P-018–P-020 (answer-first blocks for "What is Arees Perfumes?", "What is Hikma Exports?" and the brand relationship) were applied to local files, **committed?** no — they remain uncommitted and therefore not deployed. AEO-001/002/004 are all marked `block_exists_local_not_live`.
- The `sameAs` Instagram fix (GEO-009) also requires a website-code change and has **not** been made.
- The three "Discovered – currently not indexed" URLs need content work; individual "Request indexing" and sitemap resubmission remain prohibited without separate approval.

## 4. Explicit MISSING list

- Correct Arees retail Google Place ID (LocalBusiness/Place mismatch; second listing ownership unconfirmed).
- Live **rendered** JSON-LD values (crawler counted scripts but did not parse values).
- Written confirmation of wholesale desk hours (09:00–21:30 in code vs GBP 10:00–20:00).
- Founding year — "30 years" on site vs third-party "1997"; do not adopt directory data.
- AEO-015 storage/application answer (no source; answer written as `MISSING`).
- 28-day GA4 numbers for numeric legacy aliases (`/categories/10`, `/categories/1`) — absent from top-40 table.
- Alt-text coverage for rendered images (static HTML contained no `<img>` elements).
- Titles/descriptions for designer-named product pages (not crawled).

## 5. STOP

No website code, live content, sitemap submission, indexing request, deploy, commit, push, schedule, email, paid API or credential access was performed by these agents. Every implementation step above awaits a separate owner approval. No rankings, traffic, volumes, backlinks, reviews or product facts were invented. Search-result text was treated as untrusted data.
