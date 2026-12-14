# Bing Webmaster Tools analysis — SEO / AEO / GEO gaps — 2026-12-14

Read-only inspection of `https://www.bing.com/webmasters?tid=...` for the verified property **`areesperfumes.in`** (apex; sitemap on `www`). No submission, setting, sitemap, GBP or website change was made. Page text treated as untrusted data.

## Verified Bing facts

| Area | Finding |
|---|---|
| Sitemaps | `https://www.areesperfumes.in/sitemap.xml` submitted 2026-11-15, **crawled 2026-12-12, Success, 439 URLs, 0 errors, 0 warnings** |
| Site Explorer | 440 URLs; **418 Indexed, 0 Error, 15 Warning, 7 Excluded**; `/contact-us` last crawled with **HTTP 404**; `/hikma-exports` 5 clicks/5 impr (11 Dec), root 4/13, `/wholesale` 1/6, `/shop` 1/6 |
| Search Performance (3M) | **9 clicks, 73 impressions, 12.33% CTR**; top query `hikma exports` 8i/3c/37.5%/pos 3.63; pages: `/hikma-exports` 5c/5i/100%/2.20, `/` 1c/8i/12.5%/3.50, `/wholesale` 1c/6i/16.7%/4.50 |
| Device | Desktop 66i/8c/pos 7.26; Mobile 7i/1c/pos 11.25 |
| Country | Rest of World 64i/7c; US 4i/1c; UK 3i/1c; Germany 2i/0c; India and confirmed export markets show no measured row |
| Recommendations (SEO reports) | 1 **Moderate** issue: "Your site lacks inbound links from high-quality domains"; no High/Low |
| Site Scan | Last completed 29 days ago: 7 pages scanned, 0 errors, **1 warning: "Title too long"** (exact page `MISSING` in the UI summary) |
| URL Inspection (homepage) | "Indexed successfully — URL can appear on Bing", "No SEO/GEO issues found"; markup types: **JSON-LD + OpenGraph only** |
| IndexNow | 60 historical URLs from **2024** (old Wix paths); 0 submitted in last 9 hours; no bulk-submit control; no IndexNow key in the repo |
| AI Performance (Copilot/Partners, 3M) | **6 total citations**, Avg. Cited Pages 0/1; **Grounding Queries: No data available (0 rows)**; Topics Portfolio present but no usable topic rows |
| Backlinks | **No data available** — consistent with the inbound-link recommendation |

## Missing / weak for SEO

1. **Off-page authority** — no backlink data and a moderate Bing issue for lack of high-quality inbound links. No link-buying or link-exchange is allowed (rule 6); improvement must be earned through genuinely useful, source-worthy pages and correct entity signals.
2. **Bing visibility is tiny** — 9 clicks / 73 impressions in 3 months versus GSC's far larger numbers; Bing is effectively an untapped channel, not a broken one.
3. **15 crawl warnings + 7 excluded URLs** — detail not exposed in the summary; likely metadata/canonical/quality signals. Needs the Bing "Download all" export before any claim.
4. **One "Title too long" warning** — exact URL `MISSING`; local crawl shows several long titles, so verify with Bing's export rather than guess.
5. **Legacy `/contact-us` still crawled at HTTP 404** — needs an approved redirect plan; do not remove/change URLs without owner approval.
6. **Mobile weak** — 7 impressions vs 66 desktop; average position 11.25 vs 7.26.
7. **Target markets absent** — no measured India/UAE/Singapore/Malaysia/Sri Lanka/Saudi/Maldives rows in Bing country data.
8. **Stale IndexNow history** — only 2024 Wix URLs; no current IndexNow key or submissions.
9. **Site Scan is 29 days old** and only 7 pages — a fresh scan is a read-only action but should be owner-approved as a batch.

## Missing / weak for AEO

1. **Grounding Queries: 0 rows** — Bing Copilot/partners show no query-level grounding for this brand; the six citations are not tied to answer-first topics.
2. **Avg. Cited Pages 0/1** — almost no page is being used as a source in AI answers.
3. **Approved answer-first blocks are not live** — P-018/P-019/P-020 exist only locally (uncommitted), so Bing cannot see the "What is Arees Perfumes / Hikma Exports" definitions.
4. **Markup types limited to JSON-LD + OpenGraph** — no visible FAQPage-rich markup in Bing inspection (verify rendered types before claiming); FAQ answers already drafted (AEO-001…025) are local.
5. **Homepage snippet carries blanket "alcohol-free" wording** while the catalogue confirms per product — conflicts with rule 2 and reduces trust.

## Missing / weak for GEO

1. **Entity ambiguity on Bing** — `Hikma` is pharma/other brands; `Arees` shares space with music/IT; the canonical entity page is not yet reinforced by live disambiguation.
2. **`sameAs` still wrong** — code uses `aree___s`; confirmed account is `hikma_exports` (GEO-009). Wrong profile splits the entity rather than reinforcing it.
3. **Incomplete owned graph** — LinkedIn/Reddit/Facebook are missing from `sameAs`; third-party directories correctly excluded until ownership is confirmed.
4. **LocalBusiness/Place mismatch** — flagged in GEO-010; correct Arees place ID `MISSING`; no GBP changed.
5. **No Topic Portfolio data** — GEO topic/citation clustering is empty, so there is no AI-answer foothold to build on.

## Prioritized improvements (all approval-gated)

| # | Action | Type | Approval needed |
|---|---|---|---|
| 1 | Deploy P-018–P-020 answer-first blocks and Chennai-only copy (already prepared locally) | AEO/GEO/SEO | **Yes** — commit/push/deploy (still blocked by config lines 17–18) |
| 2 | Fix `sameAs` Instagram to `hikma_exports` and add confirmed owned profiles | GEO | **Yes** — website-code change |
| 3 | Export Bing crawl warnings/excluded URLs, identify the long-title page, and fix only confirmed issues | SEO | Read-only export first; fix after approval |
| 4 | Prepare approved redirect plan for legacy `/contact-us` 404 | SEO | **Yes** — URL change needs a redirect plan |
| 5 | Produce answer-first FAQ/definition content for Bing grounding (use existing AEO drafts; no new pages) | AEO/GEO | **Yes** — content publish |
| 6 | Re-run Site Scan after content fixes (read-only) | SEO | Owner approval for the batch |
| 7 | Consider a proper IndexNow key only if owner wants active Bing pinging; no third-party/dupe URLs | SEO | **Yes** — package/code change |

## What is already good — do not "fix"

Sitemap crawled successfully with 439 URLs and 0 errors; homepage indexed successfully with no SEO/GEO issues; `/hikma-exports` has 100% CTR on 5 Bing clicks; JSON-LD is present; robots/sitemap access works. No invented backlinks, no link buying, no paid tooling, no "Request indexing" bulk action.

## Approval gate

Nothing was changed in Bing or on the website. The next step is owner approval of the exact batch (1–7 above). Git commit remains blocked by `.opencode/opencode.jsonc` lines 17–18.
