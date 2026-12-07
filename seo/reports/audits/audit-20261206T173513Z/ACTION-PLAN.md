# Arees Perfumes SEO Action Plan — 2026-12-06

Status: **PROPOSED — NOT APPLIED** (owner approval required before any `storefront/**` edit, commit, push, or deploy).

## Immediate / Critical & High Priority

## Immediate (Critical / High)

- **[HIGH] Public HTML/meta contains sub-locality wording ('Moore Street' / 'Mannadi' / 'George Town')** — Per seo/rules.md, public-facing SEO copy must refer to Chennai only (prepare fix for owner approval; do not alter structured PostalAddress without owner decision). *(Evidence: https://www.areesperfumes.in/: George Town, Mannadi, Moore St; https://www.areesperfumes.in/wholesale: George Town, Mannadi, Moore St; https://www.areesperfumes.in/hikma-exports: George Town, Mannadi, Moore St; https://www.areesperfumes.in/about: George Town, Mannadi, Moore Street; https://www.areesperfumes.in/contact: George Town, Mannadi, Moore St)*

## Near-Term (Medium)

- **[MEDIUM] Sitemap contains designer-named product URLs (flagged for owner review)** — Review flagged URLs with owner before any URL/redirect change; never expand designer/dupe targeting. *(Evidence: 23 URLs matched third-party designer slug hints (rule 4 / owner rule: do not expand; flag for review))*
- **[MEDIUM] Slow server response time (>1500ms) on sampled pages** — Inspect Netlify function cold-start / API fetch latency in meta function; verify field CWV in Search Console/CrUX. *(Evidence: https://www.areesperfumes.in/product/sumaiya (1547ms))*

## Monitoring & Informational (Low / Info)

- **[INFO] No /llms.txt present (informational only — not a Google ranking factor)** — Optional only; Google Search Central states standard SEO fundamentals and crawlable factual content take precedence. *(Evidence: GET https://www.areesperfumes.in/llms.txt returned HTTP 404)*
