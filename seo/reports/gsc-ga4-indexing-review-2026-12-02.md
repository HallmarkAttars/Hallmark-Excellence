# GSC / GA4 indexing and performance review — 2026-12-02

Read-only. Credential files were used by the existing tools; they were not opened or printed. **No sitemap submission, indexing request, Indexing API call or paid service was used.**

## GSC URL inspection (9 URLs)

| Status | URLs |
|---|---|
| **INDEXED** (6) | `/`, `/wholesale`, `/hikma-exports`, `/guides/wholesale-attar-buying-guide`, `/guides/oud-perfume-guide`, `/guides/private-label-perfume-guide` |
| **PENDING — Discovered, currently not indexed** (3) | `/guides/attar-storage-and-application`, `/categories/fragrance-oils`, `/categories/roll-on-attars` |

Google-selected canonical matched ours on every indexed URL. The three pending URLs have never been crawled. P-017 was just applied locally to the pending guide but is not deployed, so no re-crawl should be expected yet.

## GSC page performance (90 days, 2026-09-03 → 2026-12-01)

- `/` 122 clicks / 1,509 impressions, pos 4.3
- `/wholesale` 34 / 546, pos 8.4
- `/guides/bakhoor-guide` 7 / **3,288**, pos 9.6 — very low CTR (0.21%)
- `/guides/roll-on-attar-guide` 4 / 589, pos 4.8
- `/guides/oud-perfume-guide` **0 / 213**, pos 9.3 — impressions but no clicks
- `/guides/how-to-spot-quality-attar` 3 / 122, pos 5.9
- `/product/javadhu-2` 2 / 113, pos 11.1
- `/guides/private-label-perfume-guide` 1 / 13, pos 38.1

High impressions with low CTR mean the pages are visible but the title/description/snippet may not match the query. This is a **content/metadata issue**, not an indexing request issue.

## GA4 page data (90 days, read-only)

`/` 1,291 sessions, `/categories/fragrance-oils` 462, `/shop` 409, `/wholesale` 348, `/categories/roll-on-attars` 326. **`/categories/10` 260 and `/categories/1` 110** still receive traffic — the legacy aliases are still live because the 301 fix is pushed but not deployed. `/categories/Roll on` 54 sessions also remains.

GA4 does **not** influence Google rankings. Its value here is diagnostic: it confirms which pages people use and that the alias redirect deployment is still outstanding.

## What this means / next actions

1. **Do not request indexing or call the Indexing API.** For ordinary guides/categories, Google indexes from links, sitemap and crawl budget. The tool exists but is not appropriate here.
2. **Deploy the pushed commits** so the 301 aliases go live and the new guide copy is crawlable. This needs owner approval for commit/push (if not already done) and a host deploy.
3. **Improve the three pending pages** with unique, answer-first content and internal links (P-009 covers fragrance oils; P-017 covers the storage guide). Roll-on attars can get a similar update if approved.
4. **Improve CTR** on high-impression guides (bakhoor, oud, roll-on) by aligning titles/meta with the actual queries — done through the page-plan/draft/review workflow, not by stuffing keywords.
5. **Measure** with equal 28-day GSC periods after ~4 weeks; no causality claim without evidence.

## Sitemap submission (owner-approved, 2026-12-02)
- `node tools/gsc/submit-sitemap.js` → HTTP 204; lastSubmitted `2026-12-02T13:42:01.223Z`.
- Follow-up `status.js`: downloaded `2026-12-02T13:42:02.539Z`, `pending: false`, `errors: 0`, `warnings: 0`.
- Submission does **not** guarantee indexing; the three pending URLs still need crawling.

## Not done
No "Request indexing", no Indexing API, no paid data, no email. Deploy remains a host-side action.
