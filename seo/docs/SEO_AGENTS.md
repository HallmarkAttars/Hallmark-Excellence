# SEO / AEO / GEO agent system — Arees Perfumes

This is the working agent system for `https://www.areesperfumes.in/`. It is **V2 only**
(`.opencode/agents/`, `opencode.jsonc`, `permissions` array). Do not install the
V1-format ZIP from ChatGPT — it would mix configuration formats.

## Free-model policy

- Paid SEO data and paid AI are OFF; monthly limit ₹0.
- Agent definitions deliberately **do not set a model**. The harness rule is to
  never set `model` unless a specific one is requested, and free availability
  changes. Check `/models` at run time; the current session uses
  `opencode/hy4-flash-free`. Other free chat models seen on 2026-12-04 include
  `deepseek-v4.1-flash-free`, `flint-40b-free`, `nemotron-3.5-lightning-free`,
  `mimo-v2.6-flash-free` and `big-pickle`.
- `seo/scripts/spend-guard.js` must block any paid attempt. Never call a paid API.

## Agents

| Agent | Job | Writes only |
|---|---|---|
| `seo-lead` | primary coordinator; runs the workflow in order and enforces approvals | `seo/**` |
| `seo-crawl` | runs the stdlib crawler and converts evidence into audit rows | `seo/data/audit.csv` |
| `seo-auditor` | technical + on-page audit and GSC analysis | `seo/data/audit.csv` |
| `seo-researcher` | search terms, intent, competitor gaps | `seo/data/keyword-research.csv` |
| `seo-aeo` | answer-first facts, FAQs, quotable sentences | `seo/data/aeo-opportunities.csv` |
| `seo-geo` | entity clarity, schema graph, `sameAs`, AI citations | `seo/data/geo-entity-map.csv`, `seo/reports/geo-entity-review.md` |
| `seo-planner` | one main intent → one page; detects overlap | `seo/data/page-plan.csv` |
| `seo-writer` | drafts only from approved plan rows | `seo/drafts/` |
| `seo-reviewer` | independent quality gate; never edits | review verdict |
| `seo-publisher` | local patch + preview + rollback steps only; never publishes | `seo/patches/`, `seo/reports/` |
| `seo-links` | internal broken-link checks; no emails | `seo/data/links.csv` |
| `seo-tracker` | equal-period GSC/GA4 comparison | `seo/reports/` |

All agents read `seo/rules.md` first. No agent may edit `storefront/**`, admin,
deploy config, `.env*`, or key files. No agent may commit, push, deploy, submit a
sitemap, enable a schedule, send email, or request individual indexing.

## Crawler (zero install)

```powershell
python seo/scripts/crawl_website_stdlib.py `
  --site https://www.areesperfumes.in/ `
  --max-pages 30 --delay 1
```

Output: `seo/data/crawls/crawl-<UTC timestamp>/` with `crawl.json`, `pages.csv`,
`links.csv`, `issues.csv`, `blocked.csv`, `summary.md`. The crawler obeys
robots.txt, uses only the Python standard library and static HTML, and does not
log in or attempt to bypass restrictions. JavaScript-rendered content is not
evaluated — a known limitation.

## Data sources already local and read-only

- `tools/gsc/report.js`, `tools/gsc/status.js`, `tools/gsc/inspect.js`
- `tools/ga4/report.js`, `tools/ga4/status.js`
- Service-account keys are gitignored and never opened or printed in chat.
- Credentials were already configured by the owner; no new OAuth setup is needed.

## Suggested first run (safe, free, read-only)

1. `seo-crawl` → 30 pages, delay 1 → audit rows.
2. `seo-auditor` → GSC/GA4 status + 28-day report → prioritised audit.
3. `seo-aeo` → answer-first blocks for brand and product questions.
4. `seo-geo` → entity map for Arees / Dahab / Hikma Exports / Hikma Perfumes.
5. `seo-lead` → combine into a report; **stop for owner approval** before any
   planner/writer/publisher action.

## What this system will not do

No invented volumes, rankings, backlinks, reviews or product facts. No new pages
where an existing page answers the need. No third-party brand or "dupe" targeting.
No live changes, publishing, deployment or sitemap submission without separate
owner approval.
