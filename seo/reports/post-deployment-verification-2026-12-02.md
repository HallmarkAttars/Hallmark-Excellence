# Post-deployment SEO verification — 2026-12-02

Scope: `https://www.areesperfumes.in/`. All checks were read-only. **No sitemap submission, Indexing API call or paid service was used.**

## Prompt analysis

The prompt asks for four verification blocks plus a final report: (1) three guide pages — HTTP 200, updated title/meta/H1/content, self-canonical, no noindex; (2) four legacy category URLs — 301 to correct destinations, no chains/loops, destination 200 + canonical, internal links updated; (3) GSC live URL tests on old and destination URLs, Google-selected canonicals, indexing status; (4) technical checks — catalogue/category loading, product pages/images, mobile, structured data, robots/sitemap. Constraint: no sitemap submission, indexing requests or Indexing API without approval. Completion requires all checks verified.

## 1. Guide pages — PASS

| URL | Status | Title | Meta description | H1 | Canonical | Robots |
|---|---|---|---|---|---|---|
| `/guides/bakhoor-guide` | 200 | Bakhoor Perfume: Benefits, Meaning & How to Use \| Arees | Bakhoor is a scented resin and oil incense with benefits at home and events… | Bakhoor: What It Is and How to Use It | self | index,follow |
| `/guides/attar-vs-perfume-oil` | 200 | Attar vs Perfume Oil: Key Differences Explained \| Arees Perfumes | A practical comparison of attar and perfume oil using confirmed Arees and Dahab facts… | Attar vs Perfume Oil: What Is the Difference? | self | index,follow |
| `/guides/how-to-choose-attar` | 200 | How to Choose an Attar: Scent, Skin & Occasion \| Arees Perfumes | A practical guide to choosing an attar by scent family… | How to Choose an Attar: A Practical Guide | self | index,follow |

All three have viewport meta and three JSON-LD blocks. **Caveat resolved in code (pending commit/deploy):** at verification time the titles/H1 were the pre-existing wording. The approved title/H1 wording has now been applied to `storefront/src/data/guides.js` and all 712 tests pass, but the change is not yet committed or deployed. Re-verify after deployment.

## 2. Category URL redirects — FAIL (live)

| Old URL | Live status | Location | GSC state |
|---|---|---|---|
| `/categories/10` | **200** | none | UNKNOWN |
| `/categories/1` | **200** | none | UNKNOWN |
| `/categories/3` | **200** | none | EXCLUDED "Page with redirect"; Google canonical `/categories/spray-bottles` |
| `/categories/Roll on` | **200** | none | UNKNOWN |

Expected destinations: `/categories/fragrance-oils`, `/categories/roll-on-attars`, `/categories/spray-bottles`, `/categories/fancy-attar-bottles`. All four destinations return HTTP 200, self-canonical and `index,follow` where checked (GSC: spray-bottles INDEXED, fragrance-oils and roll-on-attars PENDING "Discovered - currently not indexed", fancy-attar-bottles UNKNOWN).

No redirect chains/loops exist because no redirect is being served. Internal links: homepage contains no links to the four legacy URLs; sitemap excludes them; `storefront/src/utils/categorySlug.js` normalizes raw slugs to canonical keywords. However the API still returns raw category slugs (`1`, `3`, `10`, `Roll on`), so API-generated links can still emit legacy paths downstream.

**Root cause:** the 301 map was added to `storefront/api/meta.js` and pushed in commit `168b269`, but the deployed handler still returns 200 (cache-buster confirmed). Likely serverless-function deployment lag or an edge cache. Needs deployment verification, not another code guess.

## 3. GSC inspection — read-only results

- Old URLs: three UNKNOWN, one EXCLUDED (page with redirect, Google-selected canonical `/categories/spray-bottles`).
- Destinations: `spray-bottles` INDEXED; `fragrance-oils` and `roll-on-attars` PENDING "Discovered - currently not indexed"; `fancy-attar-bottles` UNKNOWN.
- No sitemap submission, indexing request or Indexing API call was made.

## 4. Technical checks — PASS with gaps

- API: `/api/products/links` 200 (404 products), `/api/categories` 200 (10), `/api/brands` 200 (5).
- Product page `/product/sumaiya`: 200; main image `res.cloudinary.com/...p7em7apuqck93xlydyv4.jpg` HEAD 200; JSON-LD types include Product, AggregateOffer, Brand, Offer, BreadcrumbList.
- Sitemap: 439 URLs, 404 product URLs, no legacy aliases. Robots disallows `/api/` and `/admin/` and declares the sitemap.
- Mobile: viewport meta present on sampled pages. **Gap:** no visual/field Core Web Vitals check (no CrUX data pulled); lab-only check not run.
- Structured data: present on sampled pages; Rich Results Test validation not run (needs separate tool/approval).

## Errors / remaining issues

1. **Legacy 301s not live** — highest priority.
2. Guide titles/H1 not updated to approved wording (meta/body only).
3. Two key category pages discovered-but-not-indexed; one destination unknown to Google.
4. API category slugs still raw, so generated links can reintroduce legacy URLs.
5. P-005 (Javadhu product) blocked — API-fed product copy, needs catalogue/API update.
6. No field CWV / visual mobile verification yet.

## Post-push recheck (after commits 168b269 and 9d65f91)

- Guide titles/H1 are now live and match the approved wording:
  - bakhoor: title "Bakhoor Perfume: Six Arees Scents and How to Use", H1 "What Is Bakhoor? A Practical Guide to Arees Bakhoor"
  - attar vs perfume oil: title "Attar vs Perfume Oil: What Is the Difference? | Arees", H1 "Attar vs Perfume Oil: What Is the Difference?"
  - how to choose: title "How to Choose an Attar: Scent Families Explained | Arees", H1 "How to Choose an Attar: Scent Families Explained"
- Frontend asset hash changed from `CITxDJvU` to `oTIt7lEm`, so the static build deployed automatically.
- The four legacy category URLs **still return HTTP 200** with no `Location`, including with `cache-control: no-cache` and cache-buster query params. Responses carry `cache-control: public, max-age=0, s-maxage=600, stale-while-revalidate=604800` and are served via Cloudflare (`cf-ray` present). The corresponding canonicals remain correct (`fragrance-oils`, `roll-on-attars`, `spray-bottles`, `fancy-attar-bottles` with `noindex,follow` on the last).
- No deploy CLI or GitHub Actions deploy workflow exists in this repo (only `keepalive.yml`); deployment automation lives outside GitHub. A manual host-side purge/redeploy or verification of the Vercel function deployment is required. Do not mark deployment complete.

## Command-line evidence

- HTTP fetch with `redirect: manual` for all four legacy URLs: `status=200`, `location=""`.
- GSC `node tools/gsc/inspect.js` on eight URLs, output summarized above.
- API counts: 404 / 10 / 5.
- Sitemap: 439 `<loc>` entries; alias regex no match.
- Product image HEAD: 200.
