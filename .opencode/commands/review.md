---
description: Independently review a drafted page (review <id>)
agent: seo-lead
subagent: false
---
Run the `review` step for id: $ARGUMENTS.

Read `seo/rules.md`, `seo/data/page-plan.csv` and `seo/drafts/<id>.md`. Confirm status is `drafted`. Launch `seo-reviewer` with the task, the draft path, the other drafts, the relevant existing pages, `seo/reviews/<id>.md` as expected output, and the rules location. The reviewer must not edit anything.

Check facts/sources, claims, usefulness, duplication, originality, metadata and schema. PASS → `review_passed`; REVISE → `revise` (max 2 rounds, then `blocked`); REJECT → `rejected`. A similarity score alone cannot pass a page. Save the review and update state/log. Stop before any approval-gated action.
