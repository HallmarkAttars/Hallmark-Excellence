# Publish preview, diff and rollback — P-008…P-012 (2026-12-02)

**Approval:** `APR-2026-12-02-02` (owner approved publishing P-008–P-012). Local code edits only; no deploy, commit or push in this step.

## Files changed

- `storefront/src/data/content.js` — `WHOLESALE` and `HIKMA_EXPORTS` blocks
- `storefront/src/data/categoryContent.js` — `fragrance oil` and `bakhoor` entries

## Applied changes

| Row | Where | Change |
|---|---|---|
| P-008 | `/wholesale` | New first section "Where to Buy Attar in Bulk for Resale": loose oils 100 g–10 kg, branded packs from 6 pieces, confirmed tiers, WhatsApp enquiry. |
| P-011 | `/wholesale` | Added answer-first minimum-order-quantity paragraph to the existing "MOQ, Wholesale Desk Hours & Order Terms" section (100 g / 6 pieces / Arees 12-piece minimum / separate brand pricing). |
| P-009 | `/categories/fragrance-oils` | New section "How to Choose a Wholesale Fragrance Oil Supplier": confirmed supplier checks, `MISSING` handling, and tier examples for Oud Kuwait 1st, Musk Rizali Extreme and Nazneen. |
| P-010 | `/hikma-exports` | New first section "Exporting Attars from India": confirmed destinations (UAE, Singapore, Malaysia, Sri Lanka, Saudi Arabia, Maldives), written quotation terms, GST/IEC, enquiry details. |
| P-012 | `/categories/bakhoor` | New section "Wholesale Bakhoor for Retailers": six confirmed 50g scents and ₹220 / three-for-₹660 / 12+ / 24+ / 36+ tiers. |

## Deviations from drafts (transparency)

- **Titles/meta descriptions were not changed** — existing wording is retained to avoid breaking existing title/meta tests and because it already matches intent. The drafts' new sections and facts were applied.
- No new pages, no locality detail, no stock/rating/medical claims, no unconfirmed export destinations.

## Verification

- `npm run build`: **passed**.
- `npm test`: **711/712 passed**. The single failure is `api/wa-cron.test.js` "sweepAll walks the registry and prunes dead sessions" timing out at 5000 ms due to KV fetch; it **passes in isolation** (4/4) and is unrelated to these copy edits. Test was not modified.
- Temporary `storefront/**` edit permissions were removed; hard guard restored.

## Rollback

```sh
cd C:\Users\acer\Desktop\Hikma-Website\Hallmark-Excellence-1
git diff > seo/logs/p008-p012-rollback.patch
git checkout -- storefront/src/data/content.js storefront/src/data/categoryContent.js
cd storefront && npm run build
```
Caution: `git checkout --` discards all local changes in those two files.

## Post-deploy checks

1. Verify the new sections appear on `/wholesale`, `/hikma-exports`, `/categories/fragrance-oils`, `/categories/bakhoor`.
2. Check canonicals remain self-referencing and robots `index,follow`.
3. GSC URL Inspection after deploy; **no sitemap submission or Indexing API** without separate approval.
4. Compare equal 28-day GSC periods after ~4 weeks; no causality claim without evidence.
