---
description: Show workflow state, approvals, spend and schedule status
agent: seo-lead
subagent: false
---
Show a concise status report. Read `seo/state.json`, `seo/rules.md`, the headers/row counts of the CSVs in `seo/data/`, and `seo/config.example.yaml`.

Report: dry-run setting, pipeline stage statuses, counts per data file, pending approvals, paid spend vs limit (must be 0), schedule enabled flag (must be false), last run, failures, and any `MISSING` inputs. Do not modify files. $ARGUMENTS can name a specific id or stage.
