# Sellbird install and research run — 2026-12-02

Scope approved by owner: **install: research/draft only**. No Gmail login, no sending, no paid services, no password requested.

## Install

- Cloned `https://github.com/ethanplusai/sellbird` into `C:\Users\acer\AppData\Local\Temp\opencode\sellbird` (isolated from the website repo).
- Version 0.5.0, AGPL-3.0, installed in a dedicated venv with Python 3.14.7. `sellbird --help` works.
- Neither `claude` nor `codex` CLI is installed, so the subscription-backed "brain" (train/write/campaign loop) cannot run here. We did not install those.
- **No `.env` was created** — no Gmail/Microsoft/SMTP credentials, no verifier keys, no discovery keys.

## Configuration (local facts only)

Wrote `sellbird.local.yaml` with:
- Persona/product/ICP from confirmed facts: alcohol-free attars/oud/oils, 6ml/8ml roll-ons, bakhoor, packaging; loose oils 100 g–10 kg; branded packs from 6 pieces; private label, GST/IEC; export markets UAE, Singapore, Malaysia, Sri Lanka, Saudi Arabia, Maldives.
- Target industries: perfume retailer, attar shop, fragrance distributor, gift shop, perfumer, event supply shop; geography India + confirmed export markets.
- `channels.email.enabled: false`, `require_approval: true`, `max_daily_sends: 0`, `follow_ups: false`, no signature/logo, `persona.linkedin: ""`, `geo_coordinates: {}`.
- Confirmed **26 free signals** (`sellbird signals --confirm free`) — local config only, no cost.

## Discovery result (honest)

`sellbird discover --estimate --city "Chennai, India" --limit 5 --max-spend 0` → 6 OSM queries, **estimated $0.0000**.

Actual free run (`--no-profile`): **0 results across 6 of 6 queries**, actual cost $0.0000. OpenStreetMap returned: "no category for 'Perfume retailer' / 'Attar shop' / 'Fragrance distributor' / 'Gift shop' / 'Perfumer' / 'Event supply shop'"; it only supports mapped trades such as `abasto`, `clinica`, `distribuidora`, `farmacia`, `por mayor`, `supermercado`, `tienda de ropa`. Paid listings/SERP providers would be needed for this niche — **not permitted** under the ₹0 spending limit.

No emails were verified, drafted, staged or sent. `sellbird status` shows 0 prospects, 0 drafts, 0 campaigns.

## What is available without breaking rules

- The unsent email template in `seo/reports/sellbird-analysis-and-email-format-2026-12-02.md` (SAMPLE/UNSENT).
- Customer analysis from our own GSC/GA4 data (same report): B2B wholesale/export buyers in India + confirmed export markets; ChatGPT AI referrals 154 sessions (India 136, UAE 12); brand queries dominate; wholesale terms small/untested.
- If the owner supplies a CSV of real opt-in customer/prospect contacts, `sellbird import <csv>` records them locally (docs say "emails nobody") — still no sending.

## Not done

No Gmail connection, no password, no API keys, no paid discovery/verification/warmup, no dashboard sign-in, no `sellbird run`, no outbound email of any kind.
