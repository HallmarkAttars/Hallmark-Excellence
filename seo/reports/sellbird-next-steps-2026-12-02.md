# Sellbird — further steps (2026-12-02)

## What is already done
- Installed Sellbird 0.5.0 in an isolated temp venv; CLI works.
- No `.env`, no credentials, no Gmail connection, no sending, no paid services.
- Confirmed business facts in `sellbird.local.yaml`; email sending disabled.
- Confirmed 26 free signals locally.
- Free OSM discovery produced 0 relevant prospects (niche categories unsupported); no cost.
- Unsent SAMPLE email and prospect CSV template created locally.

## Ordered next steps

### Step 1 — Owner supplies a real opt-in contact list
Provide a CSV with headers matching `seo/inputs/prospects-template.csv`:
`name,company,role,email,website,city,country,source,opt_in,status,notes`

Only include people/businesses you are permitted to contact, with `opt_in=YES` and a real `source` (e.g. inbound enquiry, existing customer, event contact). Do **not** add scraped guesses or competitor brand names as targets.

### Step 2 — Record locally, no email
With the CSV in place, `sellbird import <csv>` records contacts locally. Per the tool docs, `import` "emails nobody". I can run this only after you provide the file and confirm it contains no personal data beyond business contact details you are authorised to share.

### Step 3 — Customer/prospect analysis from that list
I will produce a local report: segments by industry/country, buyer roles, fit to confirmed products, and `MISSING` where data is absent. No names or emails will be copied into reports or pages.

### Step 4 — Unsent drafts only
If you later change the "Never send emails" rule explicitly, I can prepare drafts using the SAMPLE template. Every draft stays in the Outbox/local file until you approve a specific batch. Default: **do not send**.

### Step 5 — Keep SEO/GEO/AEO as the primary growth engine
Sellbird is outbound; our measured inbound work continues: GA4 AI sessions (ChatGPT 154), GSC wholesale queries, P-008–P-012 page improvements, Hikma GBP review growth and genuine photos. Those are approved, free and already in progress.

## Setup decisions recorded 2026-12-02
- Owner chose **Research + unsent drafts only**; no outbound sending.
- Local sender identity set to `infohallmarkexcellence@gmail.com` in `sellbird.local.yaml`, but **no mailbox is connected**, `.env` does not exist, `channels.email.enabled: false`, `max_daily_sends: 0`.
- Owner will supply a real opt-in CSV using `seo/inputs/prospects-template.csv` headers. Free, no-cost ways to build it are documented in `seo/inputs/README.md`; if it would require payment, use template-only instead (₹0 limit).
- Brain CLI (Claude/Codex) not installed; local research only.

## Formspree CSV attempt (2026-12-02)
- Browser reconnected; owner signed into Formspree as **Hikma Exports**.
- The account email `infohikmaexports@gmail.com` is **Pending** verification, and the dashboard shows no forms — including the website's form ID `mjybybdy` (`storefront/src/utils/contactForm.js`).
- I did not enter credentials, view email bodies, or export anything. Two handoffs were used; the page remained unverified, so I stopped rather than retry-loop.
- Owner action needed: verify the Formspree account email and sign into the account that owns form `mjybybdy`, then tell me to retry. No CSV has been created.

## CSV completed 2026-12-02
- Owner signed into the correct Formspree account; form `mjybybdy` was accessible. Built-in CSV export required a paid upgrade, so I generated the CSV in the browser from the visible 30-day inbox and downloaded it locally.
- Stored at `seo/inputs/prospects.csv` (git-ignored). Header matches the template; 5 wholesale rows. No contact values were written to reports or chat.
- `sellbird import --dry-run --no-check` → "Would add 5 of 5 people"; actual import → "Added 5 of 5 people", 0 verified, 0 sent.
- Aggregate analysis: `seo/reports/prospect-analysis-2026-12-02.md`. No email drafts generated; no sending.

## Hard limits (unchanged)
- No Gmail/password handling. If a browser sign-in is ever needed, you do it yourself via handoff.
- No sitemap submission, Indexing API, paid APIs or credits.
- No sending unless you explicitly override rule 6 and approve a named batch.
- No competitor brand targeting, fake reviews, stock/price invention or unverified export claims.

## Not done in this step
No import (no real CSV supplied), no dashboard sign-in, no emails, no paid calls.
