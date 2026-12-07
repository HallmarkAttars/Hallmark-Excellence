# Daily SEO observation run — 2026-12-07

Scheduled automation `aut_242076a75001zDwCXpCr8hu8D1` fired at 09:00 IST. `seo/rules.md` was read before any agent work. Both agents ran read-only with append-only instructions.

## Outputs (verified)

| Agent | File | New rows | Total rows |
|---|---|---|---|
| `seo-keywords` | `seo/data/keyword-scout.csv` | **44** (41 measured, 3 `untested`) | **110** (41 on 12-05, 25 on 12-06, 44 today) |
| `seo-serp` | `seo/data/serp-observations.csv` | **22** | **64** (20 on 12-05, 22 on 12-06, 22 today) |

Unique IDs, unchanged headers, no editing or duplication of earlier rows. Note: the 12-06 keyword set had grown to 25 rows before this run; the earlier stated 60-row total was stale.

## Top 5 keyword findings (measured, GSC 28d)

1. `bakhoor attar` — 0c / 25i / 0% / pos 17.88 → `/guides/bakhoor-guide`
2. `bulk perfume` — 0c / 3i / 0% / pos 33.33 → `/wholesale`
3. `fragrance wholesalers in india` — 0c / 1i / 0% / pos 39.00 → `/wholesale`
4. `private label perfume oil` — 0c / 1i / 0% / pos 76.00 → `/guides/private-label-perfume-guide`
5. `perfume manufacturers in tamilnadu` — 0c / 1i / 0% / pos 46.00 → homepage

Also flagged brand misspellings `ares perfume` (0/10/pos 6.80) and `aeres perfumes` (0/5/pos 4.60). All rows map to existing URLs; no new pages.

## Top 5 SERP findings (2026-12-07, read-only live SERPs)

1. No live visibility for `perfume exporters in india` or `perfumes wholesale` — our domain absent from the whole page (DOM check: 0 links); directories and other hubs fill AIO and organic results.
2. Head brand terms dominated by third parties: `Hikma Exports` — `/about` #2, `/hikma-exports` #8, six directories in the top 9; `Hikma Exports Chennai` — `/hikma-exports` #2, `/wholesale` #6.
3. Single-word ambiguity persists: `Hikma` is pharma-only; `Arees` AIO now leads with our shop but "Other Possible Matches" still include music/IT entities.
4. Conflicting page-layer facts flagged only: Arees panel phone `098400 78909` vs site `+91 98407 50467`, 9:30 PM close vs confirmed 20:00, `http` vs `https` website, blanket alcohol-free claim, and "Mannadi, George Town" text-fragment on `/about`. The HIKMA panel did show the confirmed 8 PM close.
5. No sitelinks under our results; guide topics uncited in AI Overviews. Positive exception: `what is bakur` — our guide #1 and cited, but its title still mismatches its H1.

## No implementation

No website-code or live-content change, GBP edit, sitemap submission, indexing request, package install, paid API, commit, push, deploy, schedule change, email or DM. Search-result text was treated as untrusted data; conflicting claims were flagged only and never adopted. All tabs opened were closed.

PENDING (unchanged): the owner-approved P-018–P-020 commit+push remains blocked by `.opencode/opencode.jsonc` lines 17–18; 15 files remain staged, no commit exists.
