# GSC & GA4 Telemetry, Indexing, and Funnel Review — 2026-12-06

Read-only audit for `https://www.areesperfumes.in/` and GA4 property `559874541`.
Security & approval rules (`seo/rules.md`) strictly observed: no key files (`tools/gsc/key.json`, `tools/ga4/key.json`, `.secrets/**`, `.env*`) were opened or printed; `submit-sitemap.js` was not executed; no storefront/admin/server files were edited; no paid APIs were called.

## Data Sources Run
- `node tools/gsc/status.js` (2026-12-06)
- `node tools/gsc/report.js --days 28` → `tools/gsc/reports/gsc-2026-12-06-28d-query+page.csv` (2026-11-08..2026-12-05; 448 rows; 73 clicks, 4,577 impressions, 1.59% overall CTR)
- `node tools/gsc/report.js --days 90 --dimension query,page` → `tools/gsc/reports/gsc-2026-12-06-90d-query+page.csv` (2026-09-07..2026-12-05; 474 rows; 98 clicks, 5,275 impressions, 1.86% overall CTR)
- `node tools/gsc/inspect.js` on 10 priority URLs (within daily quota)
- `node tools/ga4/status.js` (last 7 days)
- `node tools/ga4/report.js --funnel` and `--events` (last 28 days)
- `node tools/ga4/report.js --days 28` across `pagePath`, `sessionDefaultChannelGroup`, `sessionDefaultChannelGroup,eventName`, `sessionDefaultChannelGroup,landingPagePlusQueryString,eventName`, and `landingPagePlusQueryString,eventName`

---

## 1. Indexation & Sitemap Health

### Property & Sitemap (`node tools/gsc/status.js`)
- Property: `https://www.areesperfumes.in/` (`siteFullUser`)
- Sitemap: `https://www.areesperfumes.in/sitemap.xml`
  - `submitted`: `2026-12-02T13:42:01.223Z`
  - `downloaded`: `2026-12-04T15:27:45.013Z`
  - `pending`: `false` | `errors`: `0` | `warnings`: `0`

### URL Inspection (10 Priority URLs)

| Verdict | URL | Last Crawl (UTC) | Coverage State | Google Canonical | User Canonical |
|---|---|---|---|---|---|
| `INDEXED` | `https://www.areesperfumes.in/` | `2026-12-03T17:11:51Z` | Submitted and indexed | `https://www.areesperfumes.in/` | `https://www.areesperfumes.in/` |
| `INDEXED` | `https://www.areesperfumes.in/wholesale` | `2026-12-04T10:54:30Z` | Submitted and indexed | `https://www.areesperfumes.in/wholesale` | `https://www.areesperfumes.in/wholesale` |
| `INDEXED` | `https://www.areesperfumes.in/hikma-exports` | `2026-12-03T22:01:35Z` | Submitted and indexed | `https://www.areesperfumes.in/hikma-exports` | `https://www.areesperfumes.in/hikma-exports` |
| `INDEXED` | `https://www.areesperfumes.in/about` | `2026-11-20T20:00:59Z` | Submitted and indexed | `https://www.areesperfumes.in/about` | `https://www.areesperfumes.in/about` |
| `INDEXED` | `https://www.areesperfumes.in/guides/bakhoor-guide` | `2026-12-04T22:01:15Z` | Submitted and indexed | `https://www.areesperfumes.in/guides/bakhoor-guide` | `https://www.areesperfumes.in/guides/bakhoor-guide` |
| `INDEXED` | `https://www.areesperfumes.in/attar-perfume-shop-south-india` | `2026-12-04T13:28:31Z` | Submitted and indexed | `https://www.areesperfumes.in/attar-perfume-shop-south-india` | `https://www.areesperfumes.in/attar-perfume-shop-south-india` |
| `INDEXED` | `https://www.areesperfumes.in/guides/oud-perfume-guide` | `2026-12-05T00:42:10Z` | Submitted and indexed | `https://www.areesperfumes.in/guides/oud-perfume-guide` | `https://www.areesperfumes.in/guides/oud-perfume-guide` |
| `PENDING` | `https://www.areesperfumes.in/categories/fragrance-oils` | `never` | Discovered - currently not indexed | `-` | `-` |
| `UNKNOWN` | `https://www.areesperfumes.in/categories/roll-on-attars` | `never` | URL is unknown to Google | `-` | `-` |
| `PENDING` | `https://www.areesperfumes.in/guides/attar-storage-and-application` | `never` | Discovered - currently not indexed | `-` | `-` |

**Key Observations:**
- All 7 indexed URLs have matching `googleCanonical` and `userCanonical`.
- Two core commercial category pages (`/categories/fragrance-oils` and `/categories/roll-on-attars`) remain unindexed (`never` crawled), with `/categories/roll-on-attars` regressing from `Discovered - currently not indexed` (on 2026-12-02) to `URL is unknown to Google` (`UNKNOWN`).
- `/guides/attar-storage-and-application` remains `Discovered - currently not indexed` (`never` crawled).

---

## 2. Top Page Performance & CTR Quick Wins (28d: 2026-11-08..2026-12-05)

### Top Pages by GSC Impressions (28d)

| Page | Clicks | Impressions | CTR | Weighted Avg Pos |
|---|---:|---:|---:|---:|
| `/guides/bakhoor-guide` | 8 | 2,629 | 0.30% | 9.96 |
| `/` | 43 | 649 | 6.63% | 4.09 |
| `/product/musk-safi` | 0 | 259 | 0.00% | 15.16 |
| `/wholesale` | 11 | 130 | 8.46% | 9.74 |
| `/product/javadhu-2` | 1 | 107 | 0.93% | 10.73 |
| `/guides/roll-on-attar-guide` | 1 | 78 | 1.28% | 7.88 |
| `/product/lords` | 0 | 76 | 0.00% | 8.88 |
| `/attar-perfume-shop-south-india` | 0 | 68 | 0.00% | 13.06 |
| `/product/dpg` | 0 | 65 | 0.00% | 10.09 |
| `/guides/oud-perfume-guide` | 0 | 64 | 0.00% | 11.25 |
| `/hikma-exports` | 3 | 58 | 5.17% | 5.12 |
| `/about` | 1 | 46 | 2.17% | 6.96 |
| `/product/honey-oudh` | 0 | 35 | 0.00% | 8.00 |
| `/product/musk-tahara-liquid` | 0 | 30 | 0.00% | 11.27 |

### Priority CTR Quick Wins (Avg Position ~4–20, Low CTR)

#### A. Wholesale, Export & Core Brand Queries (Priority)
| Query | URL | Clicks | Impr (28d) | CTR | Avg Pos | Opportunity |
|---|---|---:|---:|---:|---:|---|
| `hikma exports` | `/hikma-exports` | 2 | 50 | 4.00% | 5.20 | Clarify title/meta for parent exporter identity & B2B export desk |
| `hikma exports` | `/about` | 1 | 24 | 4.17% | 5.83 | Competing with `/hikma-exports` and `/wholesale` |
| `hikma exports` | `/wholesale` | 3 | 52 | 5.77% | 4.63 | Split intent; reinforce `/hikma-exports` as primary brand/export canonical target |
| `attar wholesale in chennai` | `/wholesale` | 0 | 8 (15 in 90d) | 0.00% | 8.50 | Surface Chennai wholesale & bulk pricing/MOQ in title/meta (Chennai-only copy) |
| `loose attar wholesale` | `/wholesale` | 0 | 5 | 0.00% | 10.20 | Include bulk/loose attar pack format in wholesale snippet |
| `perfume bottle wholesale in chennai` | `/` | 0 | 3 | 0.00% | 14.67 | Route/link clearly to bottle category & wholesale |
| `wholesale perfume shop in chennai` | `/wholesale` | 0 | 3 | 0.00% | 10.00 | Align wholesale title/description with Chennai wholesale intent |
| `import and export company in chennai` | `/` | 0 | 3 | 0.00% | 18.67 | Strengthen Hikma Exports export positioning on `/hikma-exports` |

*(Note: `arees` on `/` has 4c / 203i / 1.97% CTR at pos 3.48 — high-impression navigational brand query below expected position-3 CTR.)*

#### B. Core Product & Guide Queries (Pos 4–20, Low CTR)
| Query | URL | Clicks | Impr (28d) | CTR | Avg Pos |
|---|---|---:|---:|---:|---|
| `bakhoor` | `/guides/bakhoor-guide` | 0 | 764 | 0.00% | 9.79 |
| `bakhoor perfume` | `/guides/bakhoor-guide` | 1 | 563 | 0.18% | 11.65 |
| `musk safi` | `/product/musk-safi` | 0 | 118 | 0.00% | 11.90 |
| `bakhoor fragrance` | `/guides/bakhoor-guide` | 1 | 114 | 0.88% | 11.28 |
| `bakur fragrance` | `/guides/bakhoor-guide` | 1 | 102 | 0.98% | 7.95 |
| `musk safi perfume` | `/product/musk-safi` | 0 | 96 | 0.00% | 18.45 |
| `bakur perfume` | `/guides/bakhoor-guide` | 1 | 92 | 1.09% | 8.62 |
| `bakhoor kya hota hai` | `/guides/bakhoor-guide` | 0 | 88 | 0.00% | 9.83 |
| `bakhoor in telugu` | `/guides/bakhoor-guide` | 1 | 79 | 1.27% | 5.84 |
| `javadhu oil` | `/product/javadhu-2` | 1 | 57 | 1.75% | 10.86 |
| `bakhoor meaning` / `bakhoor meaning in tamil` | `/guides/bakhoor-guide` | 1 | 108 combined | 0.93% | 6.39–7.96 |
| `dpg oil for attar` | `/product/dpg` | 0 | 43 | 0.00% | 9.60 |
| `bakhoor in english` | `/guides/bakhoor-guide` | 0 | 36 | 0.00% | 7.25 |
| `bakhoor benefits` | `/guides/bakhoor-guide` | 0 | 35 | 0.00% | 9.26 |
| `honey oudh` | `/product/honey-oudh` | 0 | 33 | 0.00% | 7.79 |
| `bakhoor attar` | `/guides/bakhoor-guide` | 0 | 32 | 0.00% | 18.25 |
| `musk tahara` | `/product/musk-tahara-liquid` | 0 | 25 (90d) / 23 (28d) | 0.00% | 11.39 |
| `how many days 6ml attar last` | `/guides/roll-on-attar-guide` | 0 | 19 | 0.00% | 7.37 |
| `attar roll on` | `/guides/roll-on-attar-guide` | 0 | 18 | 0.00% | 10.44 |
| `chocolate perfume oil` | `/product/chocolate` | 0 | 14 | 0.00% | 11.93 |
| `oud fragrance` | `/guides/oud-perfume-guide` | 0 | 12 (17 in 90d) | 0.00% | 19.08 |

*(Per owner rule, English-only workflow applies — no Tamil/Hindi/Telugu pages should be produced, though English meta descriptions on `/guides/bakhoor-guide` can directly answer "what is bakhoor / meaning & uses".)*

---

## 3. Cannibalization Watch

### A. `hikma exports` 4-Way Split (28d: 12c / 198i | 90d: 14c / 234i)
| URL | 28d Clicks / Impr / Pos | 90d Clicks / Impr / Pos | Role Assessment |
|---|---|---|---|
| `/` | 6c / 72i / 7.3 | 8c / 84i / 6.8 | Homepage capturing parent entity |
| `/wholesale` | 3c / 52i / 4.6 | 3c / 52i / 4.6 | B2B wholesale page capturing export brand |
| `/hikma-exports` | 2c / 50i / 5.2 | 2c / 74i / 5.3 | Intended canonical target, trailing on clicks |
| `/about` | 1c / 24i / 5.8 | 1c / 24i / 5.8 | Brand story absorbing exporter query |

### B. Brand & Wholesale Query Splits (28d)
- `arees attar` (17c / 198i across **9 URLs**): `/` (16c/96i/pos 1.7), `/product/lords` (0c/44i/pos 8.9), `/attar-perfume-shop-south-india` (0c/35i/pos 7.9), `/guides/roll-on-attar-guide` (0c/8i/pos 10.0), `/product/a8637d05-6b66-4c2b-93b5-9fc2cfc3fbc6` (0c/7i/pos 9.7), `/guides` (1c/5i/pos 9.8), plus `/about`, `/brand/bakhoor`, `/wholesale`.
- `arees perfume` (14c / 186i across **11 URLs**): `/` (12c/116i/pos 1.9), `/product/lords` (0c/17i/pos 8.8), `/guides` (0c/13i/pos 8.4), `/about` (0c/11i/pos 7.8), `/wholesale` (2c/10i/pos 9.1), plus 6 other product/guide pages.
- `arees` (4c / 214i across 4 URLs): `/` (4c/203i/pos 3.5), `/about` (0c/8i/pos 8.0), `/product/dubai-oudh-z`, `/product/oud-kuwait-an`.
- `attar wholesale in chennai` (0c / 9i 28d; 17i 90d): `/wholesale` (0c/8i/pos 8.5) vs `/attar-perfume-shop-south-india` (0c/1i/pos 35.0).
- `perfumes wholesale` (2c / 11i): `/wholesale` (2c/9i/pos 12.9) vs `/` (0c/2i/pos 4.0).
- `loose attar wholesale` (0c / 6i): `/wholesale` (0c/5i/pos 10.2) vs `/` (0c/1i/pos 23.0).
- `perfume manufacturers in chennai` (0c / 5i): `/` (0c/3i/pos 25.7) vs `/wholesale` (0c/2i/pos 21.0).
- `fragrance wholesale suppliers` (0c / 2i): `/` (pos 2.0) vs `/wholesale` (pos 2.0).

### C. Duplicate UUID vs. Human-Readable Product URLs (28d)
GSC shows raw UUID product URLs competing directly against slugged product URLs:
- `javadhu fragrance` / `javadhu fragrance oil` / `javadhu scent`: `/product/javadhu-2` (26i total across the three queries) vs `/product/7cb75fd3-51ff-4362-b606-eb7c3fe8c3a1` (15i total, ranking higher on `javadhu fragrance oil` at pos 6.3 vs 7.0).
- `cyril bottle`: `/product/b98a7d9e-896c-4f7e-8fb5-8fc16738b426` (0c/11i/pos 6.4) vs `/product/50ml-cyril-spray-bottle` (0c/5i/pos 7.8).
- `raymond bottle` / `raymond spray`: `/product/50ml-raymond-spray-bottle` (1c/11i combined) vs `/product/95a91dd4-caa2-40c1-808f-b4e5ad3dd0ad` (0c/7i combined).

---

## 4. Disallowed Queries Observed in GSC (Excluded from Recommendations)
Per `seo/rules.md`, third-party designer-brand/dupe queries and sub-locality (`moore street` / `mannady`) queries observed in 90d GSC data are **excluded** from target keyword recommendations and flagged only for URL review:
- Sub-locality: `mannady attar shop` (0c/2i, `/attar-perfume-shop-south-india`), `moore street shops` (0c/1i, `/`).
- Third-party brands / dupes: `tom ford oud vanilla` / `vanilla oud` / `vanille oud` (0c/8i, `/product/tom-ford-vanilla-oudh`), `naseem musk safi*` (0c/3i, `/product/musk-safi`), `fogg paradise attar` (0c/2i, `/product/fogg-paradise`), `skinned oil` (0c/2i, `/product/skinn`), `wsl perfume` (0c/2i, `/product/wsl-pure`), `al rehab red rose` (0c/1i, `/product/red-rose-spl-al-rehab`), `d&g oil` (0c/1i, `/product/dg-light-blue-eu`), `red foog` (0c/1i, `/product/8bc18258-1c4d-42e3-ad32-a53b570bb8c7`).

---

## 5. GA4 Conversion Funnel Readout (Property `559874541`)

### Overall Traffic & Funnel Counts
- **Last 7 days (`node tools/ga4/status.js`):**
  - `121` users | `108` new users | `164` sessions | `919` pageviews | `1,717` events
  - Funnel: `188` `view_item` → `27` `add_to_cart` → `10` `begin_checkout` → `2` `purchase` | `10` `generate_lead`
- **Last 28 days (`node tools/ga4/report.js --funnel` & `--events`):**
  - `4,213` `page_view` (387 users) | `611` `session_start` (385 users) | `366` `first_visit` (364 users) | `114` `form_start` (59 users)
  - `view_item`: **1,049** events (168 users)
  - `add_to_cart`: **96** events (37 users) — `9.15%` of `view_item` events / `22.0%` of `view_item` users
  - `begin_checkout`: **31** events (20 users) — `32.3%` of `add_to_cart` events
  - `purchase`: **12** events (12 users) — `38.7%` of `begin_checkout` events
  - `generate_lead` (B2B): **59** events (45 users) — `51.8%` completion rate vs `114` `form_start` events

### Funnel Performance by Channel (Last 28 Days)

| Channel Group | Sessions | Users | `view_item` | `add_to_cart` | `begin_checkout` | `purchase` | `generate_lead` |
|---|---:|---:|---:|---:|---:|---:|---:|
| **Organic Search** | 251 | 147 | 465 (77u) | 36 (16u) | 12 (9u) | 3 (3u) | 18 (16u) |
| **AI Assistant** | 177 | 132 | 311 (58u) | 38 (13u) | 14 (8u) | 6 (6u) | 29 (21u) |
| **Direct** | 120 | 99 | 171 (30u) | 9 (8u) | 2 (2u) | 2 (2u) | 10 (7u) |
| **Referral** | 29 | 9 | 58 (3u) | 11 (1u) | 3 (1u) | 1 (1u) | 0 |
| **Unassigned** | 28 | 7 | 43 (6u) | 2 (1u) | 0 | 0 | 2 (2u) |
| **Organic Social** | 6 | 6 | 1 (1u) | 0 | 0 | 0 | 0 |

**Key Channel Insights:**
- **AI Assistant is the #1 revenue & B2B lead driver** over the last 28 days: `6` purchases (50% of total) and `29` `generate_lead` events (49% of total), with `102` sessions landing directly on `/wholesale` (90 users).
- **Organic Search** drives the highest traffic (`251` sessions) and `view_item` volume (`465`), converting into `18` `generate_lead` events (16 users) and `3` `purchase` events.

### Top Viewed Pages & Landing-Page Funnel Attribution (Last 28 Days)

Top viewed `pagePath`s (`screenPageViews` / `totalUsers`):
- `/` (`569` / `183`), `/categories/fragrance-oils` (`462` / `61`), `/categories/roll-on-attars` (`307` / `57`), `/categories` (`305` / `83`), `/wholesale` (`305` / `161`), `/shop` (`203` / `85`), `/brand/arees` (`107` / `39`), `/cart` (`107` / `41`).

Landing Page (`landingPagePlusQueryString`) → Funnel Events (28d, all channels):

| Landing Page | `session_start` | `view_item` | `add_to_cart` | `begin_checkout` | `purchase` | `generate_lead` | Organic Search `session_start` | AI Assistant `session_start` |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| `/` | 239 | 517 | 50 | 15 | 5 | 21 | 105 | 21 |
| `/wholesale` | 142 | 227 | 30 | 8 | 3 | 26 | 32 | 102 |
| `/shop` | 20 | 49 | 4 | 2 | 1 | 0 | 9 | — |
| `/contact` | 7 | 16 | 0 | 0 | 0 | 7 | — | 6 |
| `/categories/fragrance-oils` (+ `?page=`) | 12 | 18 | 1 | 2 | 1 | 1 | — | 4+ |
| `/product/white-oudh` | 4 | 17 | 4 | 2 | 1 | 0 | — | 2 |
| `/product/qaf` | 3 | 6 | 1 | 1 | 1 | 0 | — | 3 |
| `/hikma-exports` | 11 | 11 | 1 | 0 | 0 | 1 | 5 | 5 |
| `/categories` | 11 | 27 | 1 | 0 | 0 | 1 | 6 | — |
| `/product/dpg` | 5 | 22 | 0 | 0 | 0 | 0 | 4 | — |
| `/product/javadhu-2` | 10 | 11 | 0 | 0 | 0 | 0 | 9 | — |
| `/guides/bakhoor-guide` | 11 | 9 | 0 | 0 | 0 | 0 | 9 | — |
| `/guides/roll-on-attar-guide` | 7 | 5 | 0 | 0 | 0 | 0 | 4 | — |

**Funnel & Measurement Takeaways:**
1. **`/` and `/wholesale` dominate conversions:** Together they account for `8` of `12` purchases (67%) and `47` of `59` `generate_lead` events (80%).
2. **Product & Guide Landing Gap:** Organic product/guide landing pages (`/product/javadhu-2` 10 sessions, `/product/dpg` 5 sessions, `/guides/bakhoor-guide` 11 sessions, `/guides/roll-on-attar-guide` 7 sessions) generated `0` `add_to_cart` and `0` `generate_lead` events. Adding clearer B2B/bulk CTAs and internal links to `/wholesale` and `/categories/fragrance-oils` on high-impression guides is worth testing (via `seo-fix-preparer` / owner review).
3. **Unindexed High-Value Category Pages:** `/categories/fragrance-oils` (`462` pageviews; converted 1 purchase + 1 lead even as a landing page) and `/categories/roll-on-attars` (`307` pageviews) are the #2 and #3 most-viewed pages on the site, yet remain `PENDING` / `UNKNOWN` in Google Search Console.
4. **Measurement Hygiene Note:** `/admin/dashboard` recorded `42` `page_view`s (`2` users) in GA4 over 28 days — consider filtering internal/admin route tracking in future measurement review.

---

## Next Recommended Actions (Preparation / Review Only)
1. **Fix-Prep (`seo-fix-preparer`):** Prepare title/meta description diffs for `/guides/bakhoor-guide` (2,629 impr, 0.30% CTR), `/product/musk-safi` (259 impr, 0% CTR), `/product/javadhu-2`, `/wholesale`, and `/hikma-exports`.
2. **Canonical & UUID Cleanup:** Investigate why UUID URLs (`/product/7cb75fd3-...`, `/product/b98a7d9e-...`, `/product/95a91dd4-...`, `/product/a8637d05-...`) are indexed and cannibalizing slugged product URLs.
3. **Category Indexation:** Strengthen internal linking and crawlable HTML content for `/categories/fragrance-oils` (`PENDING`) and `/categories/roll-on-attars` (`UNKNOWN`).
4. **Entity Disambiguation:** Differentiate `/hikma-exports` (parent export company), `/wholesale` (Chennai bulk ordering/MOQ), and `/about` (brand story) to resolve the 4-way `hikma exports` split.
