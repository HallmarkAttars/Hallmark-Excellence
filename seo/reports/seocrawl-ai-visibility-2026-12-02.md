# SEOcrawl AI visibility dashboard — analysis (2026-12-02)

URL opened in the owner's Chrome: `https://app.seocrawl.ai/dashboard/areesperfumes/llm_tracker_page/visibility?period=28&sortBy=visibility&sortDir=desc`

## What is real vs estimated

- The **Prompt Tracker / Visibility** tab explicitly says: "These numbers are an estimate... Pick the prompts and competitors below and start tracking to get real answers from each AI." Its "AI visibility score" and "How often each AI names you" are **estimates, not measured performance** — not used as facts here.
- **Pages, Opportunities, Models, Responses** tabs showed **No data** — tracking is not configured. No prompts were run and no credits were bought (paid action, approval required).
- The **GA4 AI Dashboard** tab contains **real GA4 data** for **2026-10-30 → 2026-11-26**:

| Metric | Value |
|---|---:|
| AI sessions (ChatGPT only) | **154** |
| Share of all traffic | **28.47%** |
| Average session duration | **321 s (5m 21s)** |
| Engagement rate | **82.47%** |
| Key events | **26** |
| Session key-event rate | **14.29%** |
| Total / new users | 130 / 114 |

Countries: India 136 sessions (25 key events), UAE 12 (3), Kuwait 2, Nigeria/Saudi Arabia/Oman/US/Qatar/Bangladesh 1 each. Languages: English 157, Tamil 1, Arabic 1.

## Interpretation

- **ChatGPT is the only AI referrer with real sessions** in this period. Optimise for being *cited* by ChatGPT (answer-first, crawlable, factual, entity-consistent content) rather than chasing the dashboard's estimate.
- AI traffic is meaningful (28.47% of sessions) and engaged (82.47%, 5m21s) — worth maintaining with accurate, useful pages.
- No landing-page-level AI data was available in the dashboard, so we cannot yet say which pages ChatGPT cites.
- The 40 listed prompts are **untested opportunities**, not measured demand. Free plan covers 10; no credits used.

## Filtered action plan (prompts aligned with confirmed facts and owner priorities)

Highest-value untested prompts to cover on **existing** pages:
1. "Where to buy attar in bulk for resale?" → `/wholesale`
2. "Best wholesale fragrance oil suppliers in India" → `/categories/fragrance-oils`
3. "Export attars to UAE, Singapore or Malaysia" → `/hikma-exports`
4. "Minimum order quantities for fragrance oil wholesale" → `/wholesale` FAQ
5. "Wholesale bakhoor suppliers for retailers" → `/categories/bakhoor`

Five `planned` rows (P-008–P-012) have been added to `seo/data/page-plan.csv` for owner approval before drafting. No new pages are proposed — this avoids duplicate/thin pages.

## Rejected from the dashboard's generic action plan

- Buying credits or running paid prompts without approval.
- Seeking inauthentic mentions, buying links, incentivised reviews, or influencer coverage that is not genuine.
- Using estimated visibility scores as KPIs.

## Measurement

Use **GA4 AI sessions / key events / average session duration** as the real KPIs, compared over equal 28-day periods. Treat AI answers as variable monitoring indicators, not guaranteed rankings. No sitemap submission or Indexing API call was made.
