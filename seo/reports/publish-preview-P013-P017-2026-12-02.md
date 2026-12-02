# Publish preview — P-013…P-017 (2026-12-02)

**Approval:** `APR-2026-12-02-04`. Local code edits only; no commit, push or deploy in this step.

## Files changed
- `storefront/src/data/guides.js` — four guide entries
- `storefront/src/data/content.js` — wholesale FAQ

## Applied
- **P-013** `/guides/wholesale-attar-buying-guide`: new first section "How to Verify a Genuine Attar or Fragrance Oil Supplier" — exact oil name/family, `MISSING` notes, GST/IEC, written quotation, 100 g–10 kg / 6-piece packs, confirmed alcohol-free.
- **P-014** `/guides/oud-perfume-guide`: new first section "Where to Buy Oud Oil Online" — named oud oils, Oud Kuwait 1st tier example, GST/IEC, designer-name caveat.
- **P-015** `/guides/private-label-perfume-guide`: new first section "How to Start a Perfume Business with Attars" — formats, packaging, private label, 6-piece packs, written terms; no manufacturing/certification claims.
- **P-016** `/wholesale` FAQ: "Can I get attar samples before a bulk order?" — explicitly `MISSING` policy, ask Chennai desk in writing, no free-sample promise.
- **P-017** `/guides/attar-storage-and-application`: new first section "How to Apply Attar Correctly" — small amount on pulse points, general-practice label, no fixed longevity.

No locality detail beyond Chennai, no stock/rating/medical claims, no new pages.

## Verification
- `npm test`: 67 files / **712 tests passed**.
- `npm run build`: passed.
- Hard `storefront/**` guard restored after scoped edit permission.

## Rollback
```sh
cd C:\Users\acer\Desktop\Hikma-Website\Hallmark-Excellence-1
git diff > seo/logs/p013-p017-rollback.patch
git checkout -- storefront/src/data/guides.js storefront/src/data/content.js
cd storefront && npm run build
```

## Post-deploy checks
Verify the new sections appear, canonicals self-reference, robots `index,follow`; GSC URL Inspection after deploy. No sitemap submission or Indexing API without separate approval.
