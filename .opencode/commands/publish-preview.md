---
description: Show preview, diff and rollback for an owner-approved page (publish-preview <id>)
agent: seo-lead
subagent: false
---
Run the publish-preview step for id: $ARGUMENTS.

Read `seo/rules.md`, `seo/data/page-plan.csv` and `seo/reviews/<id>.md`. Require status `review_passed` AND an explicit owner approval for this id and batch in `seo/state.json.approvals`. If either is missing, stop and ask — show nothing as publishable.

Launch `seo-publisher` with the task, the approved draft, the target route/file in `storefront/`, the review result, and the rules location. Return the exact preview, the diff against the existing page (if any), and step-by-step rollback. Do NOT edit website code, deploy, commit or submit a sitemap. Update state/log only after the owner approves the actual publish.
