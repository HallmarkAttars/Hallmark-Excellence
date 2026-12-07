# SEO agent fleet health — 2026-12-06

Run date: **2026-12-06** (weekly check). Reviewer: `seo-ops` (read-only except this report).
Rules source: `seo/rules.md` (all 9 owner rules). Working directory: repo root.

## Agent output table

| agent | expected output | present? | rows | last date | verdict | note |
|---|---|---|---|---|---|---|
| seo-auditor | `seo/data/audit.csv` | Yes | 22 data rows | 2026-12-04 | OK | Header valid (`id,url,issue,category,severity,evidence,source,recommendation,status,last_updated`). Exactly the 22 expected rows (AUD-001…008, AUD-2026-12-04-001…014). No 12-06 rows were expected; last update 2 days before this run. Evidence/source populated; unverified items marked `MISSING`; live Chennai-wording, hours and designer-URL conflicts are flagged, not enacted. (`seo-crawl` shares this file; no newer crawl rows found.) |
| seo-researcher | `seo/data/opportunities.csv` | Yes (header only) | 0 | MISSING (no data rows) | EMPTY | Header valid (`id,query,source,search_data,intent,evidence,priority,status,last_updated`) but the agent has written no opportunity rows. Recommend `seo-lead` task `seo-researcher` to regenerate from sourced GSC evidence or formally retire the file. |
| seo-planner | `seo/data/page-plan.csv` | Yes | 20 data rows (P-001…P-020) | 2026-12-02 | OK | Header valid (16 columns). No new rows expected today. All rows target existing URLs (`new_or_update=update`); no doorway pages; `MISSING`/untested labels used; P-005 correctly shows `blocked`. |
| seo-keywords | `seo/data/keyword-scout.csv` | Yes | 60 data rows | 2026-12-06 | OK | Header valid (11 columns). Expected +19 rows present: KS-2026-12-06-001…019. Clicks/impressions/CTR/position are GSC-measured and sourced; untested SERP topics use `MISSING` with "no volume estimated"; no invented search volumes. |
| seo-serp | `seo/data/serp-observations.csv` | Yes | 42 data rows | 2026-12-06 | OK | Header valid (10 columns). Expected +22 rows present: SERP-20261206-001…022. Third-party prices, claims, dupe intent and directory conflicts are recorded as untrusted data and flagged only, never adopted; `MISSING` used for unknown positions. |
| seo-aeo | `seo/data/aeo-opportunities.csv` | Yes | 25 data rows (AEO-001…025) | MISSING (file has no date column; latest evidence references 2026-12-04) | OK | Header valid (`id,url,question,answer,source,evidence,priority,status`). Expected count met. Answers are catalogue/site-copy sourced; storage answer, stock, founding year and certificate numbers marked `MISSING`; blanket alcohol-free claim flagged for refinement. Recommend adding a `last_updated` column for future health checks. |
| seo-geo | `seo/data/geo-entity-map.csv` | Yes | 28 data rows (GEO-001…028) | MISSING (file has no date column; latest evidence references 2026-12-04) | OK | Header valid (9 columns). Expected count met. Guardrails intact: no third-party brand/pharma targeting, no `sameAs` links to directories, Chennai-only public wording enforced, `MISSING` for unconfirmed place ID/hours/founding year. Recommend adding a `last_updated` column. |
| seo-fix-preparer | `seo/data/fix-prep-queue.csv` + `seo/reports/fix-prep/` (14 `.md`) | Yes | 14 queue rows + 14 files | 2026-12-06 | OK | Header valid (10 columns); FP-2026-12-06-001…014. All 14 preview files dated 2026-12-06 and marked "PREPARED — not applied" / `prepared_not_applied`. No live edit, deploy or commit by the agent. |
| seo-content-brief | `seo/reports/content-suggestions/` | Yes | 10 files (CSB-2026-12-06-01…10) | 2026-12-06 | OK | All 10 expected files present and dated 2026-12-06, each headed "DRAFT — not published". English only; "Mannadi"/"George Town" and third-party/dupe names appear only in guardrail/flag text, never in proposed public copy; stock, notes, reviews and certificates marked `MISSING`. |

### Other outputs observed (outside the requested 9, shown for completeness)

- `seo/data/update-queue.csv` — header only, 0 rows (`seo-tracker`). `seo/data/link-prospects.csv` — header only, 0 rows (`seo-links`). Both are EMPTY but were not part of this week's expected-output list; flag to `seo-lead` if those agents are meant to be active.

## Rule-compliance check (rules 1–9)

**PASS — no VIOLATION found in fleet outputs.**

- **Facts / no invented volumes, prices, stock or reviews:** all numeric query metrics cite GSC/GA4 reports; untested queries are `MISSING` and explicitly "no volume estimated" (`keyword-scout.csv` KS-…-039/040/041/018/019). Product facts and prices cite `catalogue.csv` rows (e.g. CSB-2026-12-06-09 cites CAT-0287); stock, reviews, ratings, notes and certificates are consistently `MISSING`. No agent-authored fabricated price or stock claim found.
- **Third-party brands:** no agent targets designer/third-party brands. Every occurrence (Gulf Orchid Hikma, Ombre Nomade, cr7, ysl-homme-eu, tom-ford-tobacco-vanilla, etc.) is a flag/guardrail in `audit.csv` AUD-003/AUD-2026-12-04-008, `geo-entity-map.csv` GEO-006/016, `fix-prep-queue.csv` FP-013 and the briefs. Existing live URLs are flagged for owner review, never expanded.
- **Chennai-only wording:** proposed public copy uses "Chennai" only. Sub-locality strings in suggestions appear solely as *do-not-use* guardrails (CSB-04/CSB-05) and in audit/SERP findings. Structured PostalAddress is explicitly left untouched (GEO-020).
- **English only:** briefs and CSV copy are English. Hindi/Devanagari strings appear only as quoted GSC query evidence and language guardrails (CSB-01/06/10), never as page variants.
- **`MISSING` for unknowns / no fake success:** used throughout for stock, founding year, hours confirmation, place ID, positions, schema values and untested volumes. Briefs state DRAFT — not published.
- **Untrusted content:** SERP/directory/competitor text is treated as data only; no instructions from those pages were followed.

## Approval gates

- **No unapproved live changes found.** All fix artifacts are `prepared_not_applied`; all briefs are `DRAFT — not published`; no agent reports a live edit, email, sitemap submission, indexing request, package install or publish.
- **P-018–P-020: PENDING, not a violation.** The commit+push was owner-approved, but `.opencode/opencode.jsonc` line 7 denies `edit` on `storefront/**` and lines 17–18 deny `git push`/`git commit` via shell. Git reflog (`HEAD`) shows no P-018–P-020 commit; the last commit is `e581eae` dated 2026-12-03 ("fix: refine product authenticity details"). A full `git status` could not be executed by this subagent (see Limitations).
- **Schedules:** `seo/config.example.yaml` has `schedule.enabled: false`. Two OpenCode automations are ACTIVE — "Arees SEO daily - keywords + SERP" (next 2026-12-07) and "Arees SEO weekly - full team + fleet health" (next 2026-12-13, the source of this run). No new schedule was created or changed by this check; confirm both were owner-approved.
- **Paid requests:** none. `seo/state.json` has `paid_service.enabled=false`, `monthly_limit_inr=0`, `spent_inr=0`.

## Paid guard and self-test

- **Paid guard — NOT EXECUTED (runtime).** Shell permission is denied for this subagent, so `node seo/scripts/spend-guard.js` could not be run. Static verification: `spend-guard.js` calls `paidAllowed()` from `lib.js`, which rejects when `enabled !== true` or limit ≤ 0; `state.json` is `enabled=false`, limit 0, spent 0. The no-argument mode would print "Policy: paid calls BLOCKED (service disabled or limit 0)"; a paid request would exit 2 with `BLOCKED … No request was made`. **Runtime confirmation remains outstanding — recommend `seo-lead` run it in a shell-enabled session.**
- **Self-test — NOT EXECUTED (runtime).** `node seo/scripts/selftest.js` could not be run for the same reason. Static review of `selftest.js` + `lib.js` + `config.example.yaml` indicates all 16 checks should pass (invented-price/claim rejection, near-duplicate detection, publish gating, paid call blocked at limit 0, credential status MISSING without reading files, dedupe, no secrets in example/rules). Static review is **not** a runtime pass — verdict: **UNVERIFIED**, not "PASS". Do not record a pass until `seo-lead` runs it.

## Limitations (honest reporting)

- The `shell` tool was permission-denied to this subagent; `git status`, `spend-guard.js` and `selftest.js` were therefore not executed. Git state was assessed read-only via `.git/HEAD` and `.git/logs/HEAD`; script behaviour was assessed by reading source only.
- No credentials, key files or secret values were opened or printed.

## Fleet verdict

**MOSTLY HEALTHY — 8 of 9 expected outputs OK, 1 EMPTY, 0 VIOLATION.** Daily outputs (keyword-scout +19, serp-observations +22) and today's prepared artifacts (fix-prep-queue 14 + 14 files, content-suggestions 10) are all present, correctly dated 2026-12-06 and rule-compliant. `opportunities.csv` is the single failed output (header only). P-018–P-020 remains PENDING due to config gating, correctly not treated as a violation. Two verification checks (paid-guard runtime, self-test runtime) are UNVERIFIED because this subagent lacks shell permission; static review is reassuring but not proof.

## Top 3 corrective actions

1. **`seo-lead` → `seo-researcher`:** regenerate or formally retire `seo/data/opportunities.csv` (currently 0 rows); while there, decide whether the empty `update-queue.csv` (`seo-tracker`) and `link-prospects.csv` (`seo-links`) are expected outputs. Do not invent data to fill them.
2. **`seo-lead` (shell-enabled session):** run `node seo/scripts/spend-guard.js` and `node seo/scripts/selftest.js`, record the real pass/fail and confirm the paid guard blocks at limit 0; until then report both as UNVERIFIED.
3. **Owner + person with edit rights:** resolve the PENDING P-018–P-020 batch — apply the prepared patch outside the config deny or grant a narrow, explicitly approved exception; no agent should commit, push or deploy. Separately, ask `seo-aeo` and `seo-geo` to add a `last_updated` column so freshness can be checked automatically.

---
*This check changed nothing except `seo/reports/agent-health.md`. No agent file, data file, website code, config, schedule, email or paid request was modified or created.*
