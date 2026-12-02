# Sellbird repository analysis + email format + customer analysis (2026-12-02)

## 1. What Sellbird is (read-only analysis)

Repository: `https://github.com/ethanplusai/sellbird` — public, AGPL-3.0, Python, 7.8k stars, active (pushed 2026-11-29). Description: "open-source outreach platform that runs on your Claude or ChatGPT plan. Finds companies and decision makers, verifies emails, writes personal cold email, sends it and handles the replies."

Pipeline: find companies (OpenStreetMap free, paid sources optional) → read their site for buying signals → find decision makers → verify email addresses → write personal cold email → send from Gmail/M365/SMTP → handle replies. Dashboard runs locally (`http://127.0.0.1:5555`). Default behaviour: nothing sends until the owner approves; autopilot can be enabled by the owner. Uses Claude Code/Codex subscription instead of a model API key; recommends paid email warmup and paid verifiers, with optional paid discovery.

## 2. Conflict with owner rules — must be respected

- **Rule 6: "Never send emails."** This is absolute. I cannot send, autopilot, or connect a mailbox for sending.
- **Rule 5:** installing packages, creating email drafts *in the user's account*, spending money, and enabling schedules all need separate approval. Monthly paid limit is **0** — no paid verifier, warmup, or discovery service.
- **Rule 7:** never ask for or store a password. Gmail login, if ever needed, must be done by you via browser OAuth handoff — I never see it.
- Therefore: **no Gmail connection, no sending, no paid services.** Any use must stop at research/drafting with unsent local text.

## 3. Local runtime check

- Python **3.14.7** (meets 3.11+), pip available, git available.
- **Neither `claude` nor `codex` CLI is installed** — Sellbird's "runs on your plan" dependency is not available here. Its agent-plan model routing would not work without installing/configuring those (requires your approval and your subscription).

## 4. Customer analysis for Arees Perfumes / Hikma Exports (from our own data)

- **Primary B2B segment:** retailers, perfumers, gift shops, distributors and international buyers of attars, oud/fragrance oils, roll-ons, bakhoor and packaging. Priority markets: India plus UAE, Singapore, Malaysia, Sri Lanka, Saudi Arabia, Maldives.
- **Secondary retail segment:** fragrance shoppers for alcohol-free attars/roll-ons/bakhoor, mainly Chennai and India.
- **Measured GSC (90 d):** brand queries dominate (`arees attar` 21c/154i pos 2.1; `hikma exports` 11c/76i pos 2.6). Wholesale terms exist but are small: `perfumes wholesale` 2c/8i pos 15.8; `wholesale perfume` 2c/2i pos 14.0; `perfume exporters in india` 1c/2i pos 2.5. These are untested opportunities, not volumes.
- **Measured GA4 AI referral (2026-10-30 → 2026-11-26):** ChatGPT 154 sessions, 28.47% of traffic, 82.47% engagement, 26 key events; India 136 sessions, UAE 12, plus Kuwait/Saudi/Oman/Qatar/US. Confirms export-market interest.
- **Local competitors seen:** Elite Attar & Perfumes, JAS Perfumes, OTK Perfumers, SFP Sons India; AI comparators Ajmal, Al Haramain, Nykaa, Zuper. Study categories/content only — never copy text or target their brand names without approval.

## 5. Unsent email format (local draft only — not sent, not in any account)

Subject: Wholesale attars & fragrance oils from Chennai — [Company Name]

Hello [Name],

I'm reaching out from Hikma Exports, the Chennai wholesale and export desk behind Arees Perfumes and Dahab. We supply alcohol-free attars, oud and fragrance oils, 6ml and 8ml roll-on packs, bakhoor and perfume packaging to retailers, perfumers and distributors.

Loose oils start at 100 g, and branded Arees and Dahab roll-on packs start from 6 pieces per brand. We support private-label orders, GST invoicing and IEC documentation, with terms confirmed in writing per enquiry. Export markets we serve include UAE, Singapore, Malaysia, Sri Lanka, Saudi Arabia and the Maldives.

If bulk fragrance supply is relevant to your business, I can share our catalogue and a written quotation for your required scents and pack sizes. Website: https://www.areesperfumes.in/ · WhatsApp: +91 98407 50467.

Best regards,
[Your name] · Hikma Exports · Chennai, India

**Rules for any use:** no invented recipient facts, no unverified claims, no "inspired by"/dupe targeting, English only, Chennai-only location wording, no bulk sending, no incentives for reviews. This template is `UNSENT` and must be labelled `SAMPLE` until the owner confirms each recipient and approves any draft.

## 6. Not done

No installation, no Gmail login, no emails sent, no paid service, no password requested.
