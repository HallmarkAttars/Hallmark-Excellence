# Inputs (private — gitignored)

Place verified source data here. Never put secrets here.

- **`catalogue.csv` — PRESENT (401 rows).** Parsed from the owner-supplied `C:/Users/acer/Downloads/Arees-Fragrance-Book.html` by `node seo/scripts/parse-fragrance-book.js`. Source recorded on every row. Contains name, brand, line, size, slug, image URL, notes, family, prices, per-product alcohol-free confirmation, and `stock = MISSING` for all rows. Where the book is silent, claims are `MISSING`. Regenerate with the parser if the book changes; do not hand-edit facts.
- `gsc-queries-pages-90d.csv` — Search Console queries and pages, last 3 months (use `node tools/gsc/report.js --days 90 --dimension query,page`).
- `ga4-landing-pages-90d.csv` — GA4 organic landing pages / enquiries, last 3 months.
- `catalogue-from-site.csv` — site-derived sample; 0 usable rows after HTTP 503s. Kept only as a record of the failed attempt; do not use as a fact source.

Anything not present stays `MISSING`. Never state stock. Live-site text is not a substitute for catalogue confirmation.

## Sellbird opt-in prospect CSV (free sources only)

`prospects-template.csv` is a header template with one clearly labelled `SAMPLE` row — do not import or contact that row.

Required headers: `name,company,role,email,website,city,country,source,opt_in,status,notes`. `sellbird import` requires at least an `email` column; use `--dry-run` first.

**No-cost ways to build this CSV** (choose these; do not buy lists):
1. Export wholesale enquiry submissions you already received through the website contact/wholesale form (Formspree/Shopify admin or the forwarding inbox). Include only people who asked for a quote or supplied their details.
2. Export your own existing retailer/distributor/customer spreadsheet or Google Contacts — only contacts you are permitted to approach.
3. Add inbound WhatsApp/email enquiries where the sender asked about bulk supply or export.
4. Use trade-show or event sign-up sheets you own, where the person gave a business email for follow-up.
5. For a single inbound lead, `sellbird leads add --email ... --name ... --message ... --source form` records it locally (emails nobody).

For every row set `opt_in=YES`, a real `source` (e.g. `wholesale_form`, `existing_customer`, `event_signup`), and `status=new`. Never add scraped guesses, purchased lists, or competitor brand names as targets. If building the list would require payment, use the template-only option instead — spending limit is ₹0.

The chosen local sender identity is `infohallmarkexcellence@gmail.com`, but **no mailbox is connected and sending is disabled**. Any Gmail sign-in is done by the owner via browser handoff; no password is shared.
