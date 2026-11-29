---
description: Technical + on-page SEO audit and GSC analysis (dry-run)
agent: seo-lead
subagent: false
---
Run the `audit` step of the SEO workflow defined in `.opencode/agents/seo-lead.md`.

Read `seo/rules.md` and `seo/state.json` first. Launch `seo-auditor` with the task, exact paths (`seo/data/audit.csv`, `seo/inputs/`, `tools/gsc/`, `tools/ga4/`), the rules location, and the expected output. Use only the read-only GSC/GA4 tools. No sitemap submission, no paid calls, no edits to website code.

Scope: $ARGUMENTS (empty = standard full audit). Fix indexing, technical and product-page problems before proposing new pages. Append evidence to `seo/data/audit.csv`, update `seo/state.json.pipeline.audit`, and log the run in `seo/logs/`. Report what you could not check. Stop before any approval-gated action.
