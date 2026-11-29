---
description: Draft one approved page-plan row (write <id>)
agent: seo-lead
subagent: false
---
Run the `write` step for id: $ARGUMENTS.

Read `seo/rules.md` and `seo/state.json`. Confirm `seo/data/page-plan.csv` has that id with status `approved_to_write`; if not, list the approved rows and stop. Launch `seo-writer` with the task, the row, `seo/inputs/catalogue.csv` (or `MISSING`), the target draft path `seo/drafts/<id>.md`, the rules location, and the expected output.

No invented facts, prices, stock or claims. `MISSING` for unknowns. Every draft needs title, meta description, slug, one H1, body, internal links, image needs + alt text, and a Sources block. Mark the row `drafted` only after the draft exists. Update state/log. Stop before any approval-gated action.
