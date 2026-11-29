---
description: Map one intent to one page; propose at most 5 rows for owner approval
agent: seo-lead
subagent: false
---
Run the `plan` step of the SEO workflow.

Read `seo/rules.md`, `seo/data/opportunities.csv`, `seo/data/audit.csv`, the live sitemap and `seo/state.json`. Launch `seo-planner` with the task, paths (`seo/data/page-plan.csv`), the rules location, and the expected output.

Scope: $ARGUMENTS. Map one main intent to one page; prefer improving an existing page over creating a duplicate. Score with shown reasons; priority is wholesale/export and the South Indian market. Append at most 5 rows with status `planned` to `seo/data/page-plan.csv`.

Then STOP and ask the owner to approve specific rows. Do not set `approved_to_write` and do not write drafts without that approval.
