# /seo-team — run the five-agent SEO/AEO/GEO observation cycle

Run the agents strictly in this order. Each starts with no history: pass the task, exact input paths, `seo/rules.md` location, and expected output file.

1. `seo-keywords` → `seo/data/keyword-scout.csv`
2. `seo-serp` → `seo/data/serp-observations.csv`
3. `seo-content-brief` → `seo/reports/content-suggestions/`
4. `seo-fix-preparer` → `seo/data/fix-prep-queue.csv` + `seo/reports/fix-prep/`
5. `seo-ops` → `seo/reports/agent-health.md`

Rules: read-only except each agent's own output file. No paid API, no package install, no website code/live change, no commit/push/deploy, no sitemap submission, no indexing request, no schedule, no email. Every finding needs a source; unknowns are `MISSING`. Stop for owner approval before any implementation.

After all five finish, show a short combined summary with the exact file paths and the fleet verdict. Do not implement anything from this command.
