# Publish preview, diff and rollback — P-003 (2026-11-30)

**Owner approval:** "continue with P-003 after your approval" — recorded under `APR-2026-11-30-02` (publish action, now including P-003).
**Scope:** local edit only. **No deploy, commit or push.**

## File changed

- `storefront/src/data/guides.js` — only the `roll-on-attar-guide` entry.

## Preview of applied changes

- **Title / SEO title:** "Roll-On Attar Guide: Choosing and Using 6ml & 8ml Attars"
- **Meta description:** "A practical guide to roll-on attars: choose a scent family, apply it with the steel-ball applicator and store it properly. Based on the Arees and Dahab ranges."
- **New first section "How Long Does a 6ml Roll-On Last?"** — answer-first, citing the fragrance book's alcohol-free / skin-close / long-lasting roll-on description and explicitly giving no fixed hours.
- **Replaced speculative longevity/size section** with "Choosing a Scent Family", using confirmed notes from the catalogue (Sumaiya, Royal Marriage, Cr7, White Musk, Soft, Oudh Kuwaiti, Shahi Oudh, Litchi, Blue Berry) and the confirmed 8ml Arees / 6ml Dahab split.
- **Application section** now uses the steel-ball applicator guidance and is labelled general fragrance practice, not a product promise.
- **New "Storing Attar" section** labelled general care advice.
- **FAQ** changed from "How many weeks does a 6ml roll-on last?" to "How long does a 6ml roll-on last?" — no fixed duration claimed.
- **Related links** now point to the roll-on category, Sumaiya, Royal Marriage, Dahab, Arees and `/wholesale`.
- Existing `published` / `updated` dates left unchanged — no fake recency.

## Compliance notes

- No locality detail, English only.
- Alcohol-free claim attributed to the owner-supplied fragrance book (confirmed for roll-ons). No medical, halal or skin-safe claims.
- No stock claims, invented prices, ratings or competitor text/images.

## Verification

- `npm test`: **67 files, 712 tests passed**.
- `npm run build`: **passed**.
- Project hard guard (`edit` denied on `storefront/**`) restored after the scoped temporary approval.

## Rollback

Save the current diff, then restore the single file and rebuild:
```sh
cd C:\Users\acer\Desktop\Hikma-Website\Hallmark-Excellence-1
git diff -- storefront/src/data/guides.js > seo/logs/p003-rollback.patch
git checkout -- storefront/src/data/guides.js
cd storefront && npm run build
```
Caution: `git checkout --` discards all local changes in that file; confirm no other uncommitted edits exist.

## Post-deploy checks

1. Visit `/guides/roll-on-attar-guide`; confirm title, meta description, H1 and answer-first section.
2. Check canonical `/guides/roll-on-attar-guide`, `index,follow`, Article + FAQ JSON-LD matches visible content.
3. Confirm all related links resolve and the guide still appears in `/guides` and the sitemap.
4. Use GSC URL Inspection after deploy; no sitemap submission or Indexing API call without separate approval.
5. Compare equal 28-day periods after ~4 weeks; no causality claim without evidence.
