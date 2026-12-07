# Continuous SEO agent team — 2026-12-04

## Built now, zero cost, no install

Five new V2 agents with non-colliding outputs and approval-safe permissions:

| Agent | Continuous job | Write access (only) |
|---|---|---|
| `seo-keywords` | Search terms + intent from GSC/public results | `seo/data/keyword-scout.csv` |
| `seo-serp` | Live SERP/page-display and visibility monitoring | `seo/data/serp-observations.csv` |
| `seo-content-brief` | Blog/guide briefs, reports, suggestions (DRAFT only) | `seo/reports/content-suggestions/` |
| `seo-fix-preparer` | Analyse findings, prepare local diff/preview/rollback | `seo/data/fix-prep-queue.csv`, `seo/reports/fix-prep/` |
| `seo-ops` | Fleet manager: verifies all agents' outputs, rules, spend guard | `seo/reports/agent-health.md` |

Also added: `/seo-team` command (`.opencode/commands/seo-team.md`) to run the five in order, and `seo/docs/flowise-seo-team.md` mapping the roles to documented Flowise Agentflow V2 nodes.

All five are read-only except their own output. None can edit `storefront/**`, commit, push, deploy, install packages, call a paid API, submit a sitemap, request indexing, enable a schedule, or send email. `seo-fix-preparer` only **prepares** fixes; its status is `prepared_not_applied`.

## Flowise finding

`https://github.com/FlowiseAI/FlowiseDocs` is **archived and documentation-only** (archived Sep 22, 2026). It cannot be installed as a running platform. The design in `seo/docs/flowise-seo-team.md` uses only nodes documented on the live docs site (Start, Agent, Tool, HTTP, Condition, Human Input, Direct Reply, Custom Function, Execute Flow) and places a Human Input approval gate before any action. No Flowise instance, credential or model was configured — that would require package installation and a chat-model credential, both approval-gated. No paid model was used.

## Approvals recorded and automations enabled (2026-12-04)

Owner decisions: **enable daily + weekly schedule**; **do not install Flowise**.

| Automation | ID | Trigger | Next run |
|---|---|---|---|
| Arees SEO daily — keywords + SERP | `aut_242076a75001zDwCXpCr8hu8D1` | `0 9 * * *` Asia/Kolkata | 2026-12-05 09:00 IST |
| Arees SEO weekly — full team + fleet health | `aut_242076a89001cBjxsbEljzm2gj` | `0 10 * * 0` Asia/Kolkata | 2026-12-06 10:00 IST |

Both are active, read-only and preparation-only. Their prompts explicitly forbid package install, paid API, website-code/live-content change, commit, push, deploy, sitemap submission, indexing request, further schedule changes, email and DM. Approvals `APR-2026-12-04-01` (schedule) and `APR-2026-12-04-02` (Flowise declined) are recorded in `seo/state.json`. No paid spend.

## State

New files are uncommitted; no commit/push/deploy, no website code or live content change, no sitemap or indexing action, no paid spend. The original conversation's uncommitted work was left untouched. Flowise was **not** installed; `seo/docs/flowise-seo-team.md` remains a reference design only.
