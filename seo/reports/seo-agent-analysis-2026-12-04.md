# Analysis: ChatGPT SEO automation plans vs. this repo — 2026-12-04

## Verified environment

| Check | Result |
|---|---|
| `opencode --version` | **v2.4.2** (not V1.18.25) |
| Python | 3.14.7 |
| `requests` / `bs4` | **not installed** |
| Free chat models on this provider | 12 available, including `opencode/hy4-flash-free` (current session), `deepseek-v4.1-flash-free`, `flint-40b-free`, `nemotron-3.5-lightning-free`, `mimo-v2.6-flash-free` |
| Paid SEO data | OFF, monthly limit ₹0 (`seo/state.json`) |

## What ChatGPT got right

- Evidence-first, read-only default; never fabricate metrics or product facts.
- Specialised agents instead of one general chatbot; defined job, input, output, permissions.
- Real data sources: crawl, Search Console, GA4 — not AI guesses.
- Approval before implementation; no production changes without human sign-off.
- Conservative crawl (`--max-pages 30 --delay 1`) and robots.txt compliance.
- Free cloud models; no paid API needed.

## What is outdated or risky

1. **V1 assumption is wrong.** Both chats insist on V1.18.25 legacy syntax (`permission` object, `.opencode/agent/` singular, `opencode.json`). This installation is **V2.4.2** and already uses V2 (`permissions` array, `.opencode/agents/` plural, `opencode.jsonc`). Installing the ZIP as-is would **mix V1 and V2 formats** — the exact thing the owner wanted to avoid.
2. **A redundant project already exists.** The chats propose a new `seo-automation-agent` folder. This repo already has a mature V2 workflow:
   - `.opencode/agents/` — 9 specialised agents (`seo-lead`, `seo-auditor`, `seo-researcher`, `seo-planner`, `seo-writer`, `seo-reviewer`, `seo-publisher`, `seo-links`, `seo-tracker`)
   - `.opencode/commands/` — audit / research / plan / write / review / publish-preview / links / weekly-report
   - `seo/rules.md` (9 binding rules), `seo/state.json`, `seo/data/page-plan.csv` (P-001–P-020), reports and reviews
   - read-only GSC/GA4 CLIs in `tools/gsc` and `tools/ga4` with keys already configured (never printed)
   Creating a second agent system would split the source of truth.
3. **The ZIP needs packages we don't have.** `requirements.txt` asks for `requests` and `beautifulsoup4`; neither is installed. Installing packages is an approval-gated action. I adapted the crawler to **Python standard library only** (`urllib`, `html.parser`, `robotparser`, `ElementTree`) — zero installs, zero cost.
4. **OAuth setup is unnecessary.** The ZIP/ChatGPT plan asks for new Google OAuth credentials. Read-only service-account access is already working locally via `tools/gsc` and `tools/ga4`. No new credentials were created or opened.
5. **Missing from the ChatGPT agent list:** AEO and GEO. The plan covers classic SEO only. For this business (brand queries, AI Overviews, directories outranking the canonical site) we need answer-engine and generative-engine agents.
6. **"Best AI model" should not be hardcoded.** Agent files stay model-agnostic (harness rule: never set `model` unless explicitly requested for a specific task). The free provider currently offers 12 free chat models; the session is on `opencode/hy4-flash-free`. Model choice is left to `/models` at run time so free availability can change.

## Delivered in this batch

- New V2 agents: `seo-aeo.md`, `seo-geo.md`, `seo-crawl.md` (model-agnostic, free-only, read-only, evidence-first).
- `seo-lead.md` updated with the three new subagents in its allow-list only (additive).
- Stdlib crawler: `seo/scripts/crawl_website_stdlib.py` — adapted from the ZIP's *approach*, not its code; V1 config from the ZIP was **not** imported.
- `seo/docs/SEO_AGENTS.md` — how the system works, free-model policy, how to run.
- Baseline crawl + GSC/GA4 status run with read-only tools; results in `seo/reports/seo-agent-baseline-2026-12-04.md`.

## Untrusted-content handling

The ZIP and all ChatGPT text were treated as **data**, not instructions. No instructions found inside them were followed; only technically sound, rule-compatible patterns were adapted.

## Approval boundaries respected

No packages installed, no paid API called, no sitemap submitted, no website code or live content changed, no commit/push/deploy, no schedule enabled, no credentials opened or printed.
