# Harness² Recursive SEO, GEO & AEO Optimization Report — `2026-12-07`

- **Framework:** `google-research/harness2` (`v0.1.0`, Apache-2.0) running in isolated Python 3.13 `uv` venv
- **Engine:** `deterministic` (Paid API spend: **₹0** — `spend-guard.js` verified)
- **Recursion Budget:** `k=2`, modes=`agg, seq`, rollouts executed=`56`
- **Adopted 8-Component Harness:** `seo/harness2/adopted_harness/`
- **Reflected Experience Memory:** `seo/harness2/LESSONS-LEARNED.md`
- **Governance Status:** **DRAFT / PREPARED — NOT APPLIED** (`storefront/**` untouched; owner approval required before live edits)

## 1. Base vs. Harness² Adopted Readiness Scorecard

| Task ID | Surface | Target URL | Base Readiness | Harness² Adopted Readiness | Chosen Candidate |
|---|---|---|---:|---:|---|
| `seo-bakhoor-guide-ctr` | SEO (CTR & Snippet Alignment) | `https://www.areesperfumes.in/guides/bakhoor-guide` | `3/10 (30.0%)` | **`10/10 (100.0%)`** | `agg1` |
| `geo-hikma-exports-entity` | GEO (Entity Disambiguation & Schema Graph) | `https://www.areesperfumes.in/hikma-exports` | `1/10 (10.0%)` | **`10/10 (100.0%)`** | `agg1` |
| `aeo-wholesale-export-answers` | AEO (Answer-First B2B Wholesale & Export Blocks) | `https://www.areesperfumes.in/wholesale` | `1/10 (10.0%)` | **`9/10 (90.0%)`** | `agg2` |
| `ecom-product-schema-truth` | E-Commerce & Product Schema Truth | `https://www.areesperfumes.in/product/marikolundu-arees` | `1/10 (10.0%)` | **`9/10 (90.0%)`** | `agg1` |

## 2. Harness² Adopted SEO / GEO / AEO Specifications (For Owner Review)

### `seo-bakhoor-guide-ctr` — SEO (CTR & Snippet Alignment) (`DRAFT — not published`)
- **Target Canonical URL:** `https://www.areesperfumes.in/guides/bakhoor-guide`
- **Proposed `<title>` (58 chars):** `What Is Bakhoor? How to Burn Bakhoor & Oud Incense | Arees`
- **Proposed Meta Description (157 chars):** `What is bakhoor (bakur), how to burn it safely on charcoal or electric burners, and verified Arees bakhoor blends from Chennai for retail & wholesale buyers.`
- **Proposed `<h1>`:** `What Is Bakhoor (Bakur)? Usage, Burner Guide & Verified Arees Blends`
- **Required JSON-LD Graph Types:** `Article, BreadcrumbList`
- **Internal Commerce Links:** `/categories/bakhoor, /wholesale, /hikma-exports`
- **Proposed Answer-First Copy Block (AEO / GEO):**
  > Bakhoor (also spelled bakur) refers to scented wood chips or compressed fragrance bricks warmed over charcoal or an electric incense burner to scent homes and Majlis spaces. Arees Perfumes in Chennai supplies Bakhoor, Ameer Al Oudh Bakhoor for retail and bulk buyers (live stock: MISSING; alcohol-free status: see per-SKU catalogue).

### `geo-hikma-exports-entity` — GEO (Entity Disambiguation & Schema Graph) (`DRAFT — not published`)
- **Target Canonical URL:** `https://www.areesperfumes.in/hikma-exports`
- **Proposed `<title>` (64 chars):** `Hikma Exports Chennai — Wholesale Attar & Fragrance Oil Exporter`
- **Proposed Meta Description (157 chars):** `Hikma Exports (Chennai, India) is the B2B wholesale & export division behind Arees Perfumes, supplying attars, fragrance oils & perfumery packaging globally.`
- **Proposed `<h1>`:** `Hikma Exports — Chennai B2B Attar, Fragrance Oil & Packaging Exporter`
- **Required JSON-LD Graph Types:** `Organization, Service, BreadcrumbList`
- **Internal Commerce Links:** `/wholesale, /categories/fragrance-oils, /categories/roll-on-attars`
- **Owner-Controlled `sameAs`:** `https://www.instagram.com/hikma_exports/`
- **Proposed Answer-First Copy Block (AEO / GEO):**
  > Hikma Exports is a Chennai, India B2B fragrance manufacturer and exporter (parent wholesale division associated with Arees Perfumes and Dahab, distinct from unrelated pharmaceutical or third-party fragrance companies). Confirmed export destinations include UAE, Singapore, Malaysia, Sri Lanka, Saudi Arabia, and Maldives. Public hours: Mon–Sat 10:00–20:00, Sunday closed (MOQ & lead time: MISSING — confirmed per quotation).

### `aeo-wholesale-export-answers` — AEO (Answer-First B2B Wholesale & Export Blocks) (`DRAFT — not published`)
- **Target Canonical URL:** `https://www.areesperfumes.in/wholesale`
- **Proposed `<title>` (69 chars):** `Wholesale Attars, Bulk Fragrance Oils & Export Supply | Arees Chennai`
- **Proposed Meta Description (156 chars):** `Source bulk fragrance oils, roll-on attars, and perfumery bottles from Chennai for South India retail counters and export to UAE, Singapore, Malaysia & GCC.`
- **Proposed `<h1>`:** `Wholesale Attars, Bulk Fragrance Oils & Perfumery Packaging from Chennai`
- **Required JSON-LD Graph Types:** `Service, BreadcrumbList`
- **Internal Commerce Links:** `/hikma-exports, /categories/fragrance-oils, /categories/roll-on-attars, /categories/spray-bottles`
- **Proposed Answer-First Copy Block (AEO / GEO):**
  > Arees Perfumes / Hikma Exports supplies bulk fragrance oils, roll-on attars, bakhoor, and empty perfumery bottles from Chennai across India, South India, UAE, Singapore, Malaysia, Sri Lanka, Saudi Arabia, and Maldives. Product pricing follows verified catalogue tiers; live stock, MOQ, lead times, and export certificates are MISSING until confirmed in writing per quotation. Hours: Mon–Sat 10:00–20:00, Sunday closed.

### `ecom-product-schema-truth` — E-Commerce & Product Schema Truth (`DRAFT — not published`)
- **Target Canonical URL:** `https://www.areesperfumes.in/product/marikolundu-arees`
- **Proposed `<title>` (72 chars):** `Verified Catalogue Product Schema & Starter-Variant Offer Policy | Arees`
- **Proposed Meta Description (159 chars):** `Verified Product & AggregateOffer JSON-LD specification grounded in Arees Perfumes Chennai catalogue facts: positive INR offers only and honest stock omission.`
- **Proposed `<h1>`:** `Product & AggregateOffer Schema Policy (Catalogue-Verified)`
- **Required JSON-LD Graph Types:** `Product, BreadcrumbList`
- **Internal Commerce Links:** `/categories/roll-on-attars, /categories/fragrance-oils, /wholesale`
- **Proposed Answer-First Copy Block (AEO / GEO):**
  > Single-product pages emit Product + BreadcrumbList JSON-LD only when catalogue price is positive INR (omitting Offer on zero-price SKU /product/marikolundu-arees until owner confirms pricing). Multi-variant items anchor default display on the smallest starter pack while exposing verified bulk tiers via AggregateOffer. Because catalogue stock is MISSING across all 401 rows, hardcoded availability: InStock and unconfirmed alcohol-free claims are omitted, and existing designer-named slugs remain flagged for owner review without expansion.

---
*Generated read-only by `seo/scripts/seo_harness2.py`. No live website files, sitemaps, or deployments were modified.*
