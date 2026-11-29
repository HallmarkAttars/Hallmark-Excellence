# Inputs (private — gitignored)

Place verified source data here. Never put secrets here.

- **`catalogue.csv` — PRESENT (401 rows).** Parsed from the owner-supplied `C:/Users/acer/Downloads/Arees-Fragrance-Book.html` by `node seo/scripts/parse-fragrance-book.js`. Source recorded on every row. Contains name, brand, line, size, slug, image URL, notes, family, prices, per-product alcohol-free confirmation, and `stock = MISSING` for all rows. Where the book is silent, claims are `MISSING`. Regenerate with the parser if the book changes; do not hand-edit facts.
- `gsc-queries-pages-90d.csv` — Search Console queries and pages, last 3 months (use `node tools/gsc/report.js --days 90 --dimension query,page`).
- `ga4-landing-pages-90d.csv` — GA4 organic landing pages / enquiries, last 3 months.
- `catalogue-from-site.csv` — site-derived sample; 0 usable rows after HTTP 503s. Kept only as a record of the failed attempt; do not use as a fact source.

Anything not present stays `MISSING`. Never state stock. Live-site text is not a substitute for catalogue confirmation.
