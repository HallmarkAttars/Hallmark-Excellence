# Daily SEO observation run — 2026-12-05

Scheduled automation `aut_242076a75001zDwCXpCr8hu8D1` fired at 09:00 IST. Two agents ran, read-only, with `seo/rules.md` applied.

## Outputs

| Agent | File | Rows |
|---|---|---|
| `seo-keywords` | `seo/data/keyword-scout.csv` | **41** (38 measured GSC, 3 `untested` with numeric fields `MISSING`) |
| `seo-serp` | `seo/data/serp-observations.csv` | **20** (all dated 2026-12-05) |

Both files were verified after the runs: exact required headers, unique IDs, no duplicates. The SERP agent noted `keyword-scout.csv` as missing when it checked; the keyword agent had not finished writing at that moment — the file exists with 41 rows now.

## Top 5 keyword findings (measured)

1. `arees attar` — 14c / 90i / 15.56% / pos 1.74 → `/`
2. `arees perfume` — 11c / 113i / 9.73% / 1.85 → `/`
3. `hikma exports` — 6c / 65i / 9.23% / 7.26 → `/`
4. `arees` — 4c / 194i / 2.06% / 3.37 → `/`
5. `hikma exports` (90d query-level) — 11c / 76i / 14.47% / 2.61

Themes: `hikma exports` split across `/`, `/wholesale`, `/hikma-exports`, `/about`; wholesale terms have clicks but weak positions (`perfumes wholesale` pos 15.43); bakhoor guide ~726 impressions with 0 clicks. Third-party designer-brand/dupe queries and "moore street shops" were excluded per owner rules. Every row maps to an existing URL — no new pages.

## Top 5 SERP visibility gaps

1. Wholesale/export queries show no organic page-1 presence; directories dominate; HIKMA Exports appears only in a local pack.
2. Brand AI Overviews are captured by unrelated entities (music/IT/academia for "Arees", pharma for "Hikma", a third-party "Hikma" perfume with dupe-style related searches).
3. `Hikma Exports` positions shifted since 2026-12-02: `/about` now #4; `/hikma-exports` and `/wholesale` absent from top 9. Six of nine results are directories.
4. Conflicting public facts: live snippets say 9:00–21:30 vs confirmed Mon–Sat 10:00–20:00; Justdial shows different hours/addresses; Arees panel phone differs from the site; Google text-fragment highlights "Mannadi, George Town" (Chennai-only breach, AUD-2026-12-04-002). All flagged, never adopted.
5. Informational guides uncited in AI Overviews; exception: `what is bakur` has our guide at #1 and cited, but the title/H1 mismatch from AUD-2026-12-04-004 remains live.

## No implementation

No website-code or live-content change, GBP edit, sitemap submission, indexing request, schedule change, email/DM, commit, push, deploy, package install or paid API. No key file opened. Search-result text was treated as untrusted data; no instructions in it were followed. All browser tabs opened by the agent were closed.
