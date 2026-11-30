# Publish preview, diff and rollback — P-001 and P-002 (2026-11-30)

**Owner approval:** `APR-2026-11-30-02` (action `publish`, rows P-001 and P-002). P-003 is **not** included.
**Scope:** local edits only in the repository. **No deploy, commit or push was performed.**

## Files changed

- `storefront/src/data/content.js` — `HIKMA_EXPORTS` and `WHOLESALE` copy blocks only.
- `storefront/src/utils/seo.js` — meta descriptions for the two pages only.

## Preview of applied changes

### P-001 `/hikma-exports`
- Title (unchanged): `Perfume Exporter in Chennai | Hikma Exports & Hikma Perfumes`
- Meta description now: "Hikma Exports supplies alcohol-free attars, oils, roll-ons and bakhoor from Chennai. GST invoice, IEC documents and written export quotations." (≤160 chars, required by existing test)
- Locality removed: "From Mannadi, George Town" → "From Chennai"; address-style FAQ answer replaced with "based in Chennai, Tamil Nadu, India"; "visit the Moore Street office" → "visit our Chennai office".
- Saudi Arabia added to export markets while preserving the exact phrase the existing tests assert.
- Internal links and product facts unchanged.

### P-002 `/wholesale`
- Title (unchanged): `Perfume & Attar Wholesale in Chennai | Hikma Exports`
- Meta description now: "Wholesale attars, oils and roll-ons from Chennai. Loose oils from 100 g, separate Arees and Dahab packs from 6 pieces, private label and written quotations." (contains the facts asserted by tests)
- Locality removed from intro, overview, order-support section and "Where is the wholesale office?" FAQ.
- Export lists include Saudi Arabia; MOQ, tiers, hours and brand rules unchanged.

## Deviations from the drafts (for transparency)

1. **H1 not changed.** Draft P-001 proposed "Perfume Export from Chennai"; the existing H1 is asserted by `HikmaExports.test.jsx`, so it was left unchanged to avoid breaking user tests. The page still targets the same query.
2. **Meta descriptions shortened** to satisfy existing tests (≤160 chars, and required facts). Meaning and confirmed facts are preserved.
3. No other page's copy was changed. `About`, `Contact`, `SouthIndia` and shared address constants still contain their original address text — outside this approval.

## Verification performed

- `npm test`: **67 files, 712 tests passed**.
- `npm run build`: **passed**.
- Grep of `content.js` lines 393–767: no `Mannadi` or `Moore Street` in the two edited blocks.
- Project hard guard (`edit` denied on `storefront/**`) restored after the scoped temporary approval.

## Rollback steps (if needed)

From the repository root, first save the current diff:
```sh
cd C:\Users\acer\Desktop\Hikma-Website\Hallmark-Excellence-1
git diff -- storefront/src/data/content.js storefront/src/utils/seo.js > seo/logs/p001-p002-rollback.patch
```
Then restore the two files and rebuild:
```sh
git checkout -- storefront/src/data/content.js storefront/src/utils/seo.js
cd storefront && npm run build
```
Caution: `git checkout --` discards *all* local changes in those two files. Confirm no other uncommitted edits exist (there were none at the time of this change).

## Post-deploy checks (for the person with edit rights)

1. Visit `/hikma-exports` and `/wholesale`; confirm title, meta description, H1 and visible copy.
2. Check canonicals remain `/hikma-exports` and `/wholesale`; robots `index,follow`.
3. Validate JSON-LD (Service/FAQ/Breadcrumb) matches visible content with Rich Results Test.
4. Check internal links resolve and sitemap still lists both URLs.
5. Use GSC URL Inspection after deploy; **do not submit the sitemap or request indexing without separate approval**.
6. Compare equal 28-day GSC periods after ~4 weeks; no causality claim without evidence.
