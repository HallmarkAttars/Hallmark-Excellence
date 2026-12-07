# Daily SEO Monitor — 2026-12-07

**Site:** `https://www.areesperfumes.in/` | **GA4 Property:** `559874541` | **Scope:** Read-only daily monitoring under [seo/rules.md](file:///C:/Users/acer/Desktop/Hikma-Website/Hallmark-Excellence-1/seo/rules.md)

## Executive Summary

- **Spend Guard:** `paid_service.enabled=false`, `monthly_limit_inr=0`, `spent_inr=0` (paid API calls blocked).
- **SEO Drift (`compare`):** `CRITICAL=0`, `WARNING=0`, `INFO=0` against the `2026-12-06` baseline; sitemap URL count steady at `439 → 439`. See [drift-2026-12-07.md](file:///C:/Users/acer/Desktop/Hikma-Website/Hallmark-Excellence-1/seo/reports/drift/drift-2026-12-07.md).
- **GSC Sitemap & Search (28d: `2026-11-09..2026-12-06`):** Sitemap `https://www.areesperfumes.in/sitemap.xml` refreshed (`downloaded: 2026-12-07T02:53:39.599Z`, `0` errors, `0` warnings). Overall 28d performance: **73 clicks**, **4,748 impressions** (`+171` vs. yesterday's 28d window of `4,577`), **1.54% CTR** across **471** query-page rows ([gsc-2026-12-07-28d-query+page.csv](file:///C:/Users/acer/Desktop/Hikma-Website/Hallmark-Excellence-1/tools/gsc/reports/gsc-2026-12-07-28d-query+page.csv)).
- **GA4 7-Day Funnel:** Rolling 7-day (`node tools/ga4/status.js`) recorded **115 users**, **153 sessions**, **770 pageviews**, `145` `view_item` → `13` `add_to_cart` → `7` `begin_checkout` → `2` `purchase` | `5` `generate_lead`. Lower funnel counts vs. `2026-12-06` (`188` / `27` / `10` / `2` / `10`) are driven by the high-activity `2026-11-29` day rolling out of the 7-day window as `2026-12-07` (partial day as of 11:45 IST) enters.

---

## 1. Spend Guard & Compliance Check

Command: `node seo/scripts/spend-guard.js`

- `paid_service.enabled=false`
- `monthly_limit_inr=0`
- `spent_inr=0`
- `Policy: paid calls BLOCKED (service disabled or limit 0).`
- Compliance verified: read-only on `storefront/**`, `admin/**`, `server/**`, `netlify.toml`, `.env*`; no key files opened/printed; no commits, pushes, deploys, sitemap submissions, or package installs.

---

## 2. Live SEO Drift Monitor

Command: `python seo/scripts/seo_drift.py compare` → [drift-2026-12-07.md](file:///C:/Users/acer/Desktop/Hikma-Website/Hallmark-Excellence-1/seo/reports/drift/drift-2026-12-07.md)

| Metric | Value |
|---|---|
| Baseline Captured | `2026-12-06T17:30:35.740570+00:00` |
| Current Snapshot | `2026-12-07T06:16:37.146001+00:00` |
| Sitemap URLs | `439` → `439` |
| CRITICAL Regressions | `0` |
| WARNING Regressions | `0` |
| INFO Changes | `0` |

**Status:** No HTTP status, canonical, `noindex`, title/H1, JSON-LD, `robots.txt`, sitemap count, or sub-locality wording drift detected.

---

## 3. Google Search Console Telemetry & CTR Quick Wins

Commands: `node tools/gsc/status.js`, `node tools/gsc/report.js --days 28`

### Sitemap & Property Status
- Property: `https://www.areesperfumes.in/` (`siteFullUser`)
- Sitemap: `https://www.areesperfumes.in/sitemap.xml` — `submitted: 2026-12-02T13:42:01.223Z` | `downloaded: 2026-12-07T02:53:39.599Z` (refreshed today from `2026-12-04T15:27:45.013Z`) | `pending: false` | `errors: 0` | `warnings: 0`

### 28-Day Summary (`2026-11-09..2026-12-06`)
- **Total:** `73` clicks | `4,748` impressions | `1.54%` CTR | `471` query-page rows ([gsc-2026-12-07-28d-query+page.csv](file:///C:/Users/acer/Desktop/Hikma-Website/Hallmark-Excellence-1/tools/gsc/reports/gsc-2026-12-07-28d-query+page.csv))
- **vs. `2026-12-06` 28d snapshot** ([gsc-ga4-indexing-review-2026-12-06.md](file:///C:/Users/acer/Desktop/Hikma-Website/Hallmark-Excellence-1/seo/reports/gsc-ga4-indexing-review-2026-12-06.md)): `73 → 73` clicks, `4,577 → 4,748` impressions (`+171`, `+3.74%`), `1.59% → 1.54%` CTR, `448 → 471` rows.

### Top Pages by 28d Impressions
| Page | Clicks | Impr | CTR | Weighted Avg Pos |
|---|---:|---:|---:|---:|
| `/guides/bakhoor-guide` | 8 | 2,716 | 0.29% | 9.93 |
| `/` | 43 | 651 | 6.61% | 4.08 |
| `/product/musk-safi` | 0 | 294 | 0.00% | 15.04 |
| `/wholesale` | 11 | 140 | 7.86% | 9.81 |
| `/product/javadhu-2` | 1 | 116 | 0.86% | 10.69 |
| `/guides/roll-on-attar-guide` | 1 | 85 | 1.18% | 7.93 |
| `/product/lords` | 0 | 74 | 0.00% | 8.87 |
| `/attar-perfume-shop-south-india` | 0 | 70 | 0.00% | 12.71 |
| `/guides/oud-perfume-guide` | 0 | 64 | 0.00% | 11.23 |
| `/product/dpg` | 0 | 61 | 0.00% | 10.08 |
| `/hikma-exports` | 3 | 58 | 5.17% | 4.91 |
| `/about` | 1 | 50 | 2.00% | 6.74 |

### Priority 1: Wholesale, Export & B2B CTR Quick Wins
*(All recommendations are English-only and Chennai-only; third-party designer brands and sub-locality queries excluded.)*

| Query | Landing Page | Clicks | Impr | CTR | Avg Pos | Quick-Win Action (Prep-Only) |
|---|---|---:|---:|---:|---:|---|
| `hikma exports` | `/hikma-exports` | 2 | 52 | 3.85% | 5.04 | Sharpen title/meta to establish `/hikma-exports` as the canonical B2B export desk (currently out-clicked by `/` `6c/74i` and `/wholesale` `3c/52i`, plus `/about` `1c/26i`). |
| `hikma exports` | `/wholesale` | 3 | 52 | 5.77% | 4.63 | Differentiate `/wholesale` snippet for bulk/MOQ buyers and cross-link export inquiries to `/hikma-exports`. |
| `dpg oil for attar` (+ `dpg for attar`, `dpg fragrance oil`, `dpg perfume oil`) | `/product/dpg` | 0 | 55 combined (`39` on main query) | 0.00% | 9.54–11.50 | Clarify B2B/compounding utility (carrier/solvent grade, verified pack sizes) in `/product/dpg` title & meta description. |
| `perfume wholesale in chennai` | `/wholesale` | 0 | 10 | 0.00% | 21.50 | Surface Chennai wholesale dispatch & bulk attar/oil ordering in `/wholesale` H1/meta (Chennai-only wording). |
| `attar wholesale in chennai` | `/wholesale` | 0 | 8 | 0.00% | 8.50 | Highlight Chennai-based attar wholesale supply in title/description to convert page-1 impressions. |
| `perfume bottle manufacturers in chennai` | `/` | 0 | 8 | 0.00% | 2.00 | High-intent pos-2 query hitting `/` with 0 clicks; verify bottle-supply copy & link from `/` to `/categories/spray-bottles` and `/wholesale`. |
| `loose attar wholesale` | `/wholesale` | 0 | 5 | 0.00% | 10.20 | Explicitly reference loose/bulk attar supply in `/wholesale` meta snippet. |
| `import and export company in chennai` / `export perfume` | `/` | 0 | 6 combined | 0.00% | 2.33–18.67 | Route export authority signals from `/` toward `/hikma-exports`. |

### Priority 2: Non-Wholesale High-Impression / Low-CTR Quick Wins (Pos 4–20)
- **`/guides/bakhoor-guide`:** `bakhoor` (`0c / 776i / pos 9.78`), `bakhoor perfume` (`1c / 573i / 0.17% / pos 11.68`), `bakur fragrance` (`1c / 114i / 0.88% / pos 8.24`), `bakhoor fragrance` (`1c / 112i / 0.89% / pos 11.39`), `bakur perfume` (`1c / 94i / 1.06% / pos 8.64`), `bakhoor meaning` (`0c / 63i / pos 7.70`), `bakhoor in english` (`0c / 41i / pos 7.34`), `bakhoor benefits` (`0c / 37i / pos 9.35`). English-only answer-first title/meta refinement can lift CTR across 2,716 impressions.
- **`/product/musk-safi`:** `musk safi` (`0c / 129i / pos 11.94`) & `musk safi perfume` (`0c / 117i / pos 17.73`) — **246 combined impressions, 0 clicks** (excluding third-party brand-prefixed `naseem*` queries per `seo/rules.md`).
- **`/product/javadhu-2` vs UUID duplicate:** `javadhu oil` (`1c / 62i / 1.61% / pos 10.73`), `javadhu fragrance` (`0c / 18i / pos 8.44`), while UUID URL `/product/7cb75fd3-51ff-4362-b606-eb7c3fe8c3a1` still draws `16i` across `javadhu*` queries (same UUID cannibalization pattern on `cyril bottle` `/product/b98a7d9e-896c-4f7e-8fb5-8fc16738b426` `11i` and `raymond bottle` `/product/95a91dd4-caa2-40c1-808f-b4e5ad3dd0ad` `7i`).
- **`/product/honey-oudh`:** `honey oudh` (`0c / 35i / pos 7.77`).
- **`/guides/roll-on-attar-guide`:** `attar roll on` (`0c / 20i / pos 10.60`), `how many days 6ml attar last` (`0c / 19i / pos 7.37`).

---

## 4. GA4 7-Day Funnel & Channel Changes

Commands: `node tools/ga4/status.js`, `node tools/ga4/report.js --days 7 --funnel`, `node tools/ga4/report.js --days 7 --dimension pagePath --metric screenPageViews,totalUsers --limit 15`, `node tools/ga4/report.js --days 7 --dimension sessionDefaultChannelGroup,eventName --metric eventCount,totalUsers --limit 50`

### 7-Day Rolling Comparison (`status.js`: `2026-12-06` vs. `2026-12-07`)

| Metric (Last 7 Days) | 2026-12-06 Snapshot | 2026-12-07 Snapshot | Change | 2026-12-07 Unique Users (`--days 7 --funnel`) |
|---|---:|---:|---:|---:|
| **Users** | 121 | 115 | `-6` (`-5.0%`) | — |
| **New Users** | 108 | 104 | `-4` (`-3.7%`) | — |
| **Sessions** | 164 | 153 | `-11` (`-6.7%`) | — |
| **Pageviews** | 919 | 770 | `-149` (`-16.2%`) | — |
| **Events** | 1,717 | 1,454 | `-263` (`-15.3%`) | — |
| `view_item` | 188 | 145 | `-43` (`-22.9%`) | 45 users |
| `add_to_cart` | 27 | 13 | `-14` (`-51.9%`) | 10 users |
| `begin_checkout` | 10 | 7 | `-3` (`-30.0%`) | 5 users |
| `purchase` | 2 | 2 | `0` (`0.0%`) | 2 users |
| `generate_lead` | 10 | 5 | `-5` (`-50.0%`) | 5 users |

### Funnel Change Drivers (14-Day Daily Event Check)
- Running `node tools/ga4/report.js --days 14 --dimension date,eventName` confirms the 7-day drop is a **window roll-off effect**, not a mid-week outage: `2026-11-29` alone accounted for `52` `view_item`, `14` `add_to_cart`, `3` `begin_checkout`, and `5` `generate_lead` events (`27 - 14 = 13`, `10 - 3 = 7`, `10 - 5 = 5`), and fell out of the rolling 7-day window today while `2026-12-07` is still a partial day (as of 11:45 IST, `5` `view_item`).
- **7-Day Funnel Conversion Ratios (2026-12-07):**
  - `view_item → add_to_cart`: `8.97%` of events (`13/145`) | `22.2%` of users (`10/45`)
  - `add_to_cart → begin_checkout`: `53.8%` of events (`7/13`) | `50.0%` of users (`5/10`)
  - `begin_checkout → purchase`: `28.6%` of events (`2/7`) | `40.0%` of users (`2/5`)
  - `form_start → generate_lead`: `31.3%` (`5` `generate_lead` / `16` `form_start`)
- **7-Day Channel Mix:**
  - **Organic Search:** `75` sessions (`46` users), `431` pageviews, `93` `view_item`, `6` `add_to_cart`, `4` `begin_checkout`, `1` `purchase`, `3` `generate_lead` (`11` `form_start`).
  - **AI Assistant:** `23` sessions (`23` users), `161` pageviews, `31` `view_item`, `5` `add_to_cart`, `3` `begin_checkout`, `1` `purchase`, `2` `generate_lead` (`5` `form_start`).
  - **Direct:** `43` sessions (`40` users), `118` pageviews, `12` `view_item`, `1` `add_to_cart`, `0` `generate_lead`.
- **Top Viewed Paths (7d):** `/` (`137` views / `49` users), `/categories/fragrance-oils` (`90` / `19`), `/wholesale` (`68` / `43`), `/categories/roll-on-attars` (`60` / `15`), `/categories` (`47` / `19`), `/brand/arees` (`38` / `12`), `/shop` (`33` / `13`).
- *(Reference 28d funnel baseline via `node tools/ga4/report.js --funnel`: `1,027` `view_item` (173u) → `87` `add_to_cart` (36u) → `31` `begin_checkout` (20u) → `12` `purchase` (12u) | `55` `generate_lead` (42u).)*

---

## 5. Recommended Next Actions (Owner Review Only)

1. **Resolve `hikma exports` 4-way cannibalization (`/`, `/wholesale`, `/hikma-exports`, `/about`)** via prepared title/meta/internal-link diffs so `/hikma-exports` captures B2B export queries and `/wholesale` captures bulk/MOQ wholesale queries.
2. **Apply CTR metadata quick wins on `/wholesale`, `/product/dpg`, and `/guides/bakhoor-guide`** (English-only, Chennai-only; target `perfume wholesale in chennai`, `attar wholesale in chennai`, `dpg oil for attar`, and `bakhoor` / `bakhoor perfume`).
3. **Continue monitoring `/categories/fragrance-oils` and `/categories/roll-on-attars` indexation** (both are #2 and #4 top-viewed paths in GA4 over the last 7 days, yet remained unindexed in yesterday's URL Inspection review).
4. **Consolidate duplicate UUID product URLs** (`7cb75fd3-...`, `b98a7d9e-...`, `95a91dd4-...`) via owner-approved canonical/redirect review in `seo/reports/fix-prep/`.
