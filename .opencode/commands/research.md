---
description: Search terms, intent and competitor gaps from GSC/GA4 first
agent: seo-lead
subagent: false
---
Run the `research` step of the SEO workflow.

Read `seo/rules.md`, `seo/data/audit.csv` and `seo/state.json`. Launch `seo-researcher` with the task, paths (`seo/inputs/`, `seo/data/opportunities.csv`, `tools/gsc/report.js`, `tools/ga4/report.js`), the rules location, and the expected output.

Scope: $ARGUMENTS (empty = wholesale/export priority). Use GSC data first. Paid SEO data is off with limit 0 — call `node seo/scripts/spend-guard.js` before any paid request; it must block. Without measured volume, label ideas `untested`. Study competitors for gaps only; never copy text/images or target another company's brand. Append sourced rows to `seo/data/opportunities.csv` and update state/log. Stop before any approval-gated action.
