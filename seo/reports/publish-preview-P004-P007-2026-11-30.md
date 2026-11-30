# Publish preview, diff and rollback — P-004, P-006, P-007 (2026-11-30)

**Approval:** `APR-2026-11-30-04` (publish P-004, P-006, P-007). **P-005 is blocked** — see below.

## Changes applied to `storefront/src/data/guides.js`

- **P-004 `/guides/bakhoor-guide`:** meta description updated (test-compatible, includes "benefits", ≤155 chars); "What Is Bakhoor?" section now opens with the six confirmed 50g Arees bakhoor scents and the ₹220 / three-for-₹660 / 12+ wholesale tiers. No health claim.
- **P-006 `/guides/attar-vs-perfume-oil`:** meta description updated; "The Short Answer" now opens with the confirmed fact that all Arees/Dahab attars, oud and fragrance oils are alcohol-free concentrates, and distinguishes attar (traditional format) from perfume oil (broader commercial term). No composition claim for a named product.
- **P-007 `/guides/how-to-choose-attar`:** meta description updated; "Start With Scent Families" now opens with confirmed catalogue family examples (Sumaiya, Royal Marriage, Cr7, White Musk, Soft, Oudh Kuwaiti, Shahi Oudh, Litchi, Blue Berry, Kasturi Musk) and notes Javadhu's individual notes are `MISSING`.

No locality wording in any changed copy; English only; no stock, rating, review, medical or third-party-brand claims.

## P-005 blocked (not published)

`/product/javadhu-2` is rendered from the live product API. There is no local product-copy file in this repository, and the repository's product data does not contain that item. Applying the draft would require a catalogue/API update or a backend access the owner has not granted. Status set to `blocked`; draft and review remain in `seo/drafts/P-005.md` and `seo/reviews/P-005.md`.

## AUD-005/006 fix (same commit)

`storefront/api/meta.js` now contains an explicit `LEGACY_CATEGORY_REDIRECTS` map that issues a 301 before SEO build for `1`, `3`, `10`, text aliases and `Roll on` → `fancy-attar-bottles`. `api/meta.test.js` 47/47, full suite 712/712, build passed. Live still returns 200 until this function deploys; recheck after push.

## Verification

- `npm test`: **67 files, 712 tests passed**.
- `npm run build`: **passed**.
- Project hard `storefront/**` edit guard restored after each scoped temporary approval.

## Rollback

Save the diff, restore the two storefront files and rebuild:
```sh
cd C:\Users\acer\Desktop\Hikma-Website\Hallmark-Excellence-1
git diff > seo/logs/p004-p007-alias-rollback.patch
git checkout -- storefront/src/data/guides.js storefront/api/meta.js
cd storefront && npm run build
```
Caution: `git checkout --` discards all local changes in those two files.

## Post-deploy checks

1. Visit the three guide URLs; confirm meta descriptions, H1 and new paragraphs.
2. Check `/categories/10`, `/1`, `/3`, `/categories/Roll on` now return 301 to canonical URLs.
3. Use GSC URL Inspection; no sitemap submission or Indexing API without separate approval.
4. Compare equal 28-day periods after ~4 weeks; no causality claim without evidence.
