# ChatGPT growth strategy — analysis and filtered implementation plan (2026-12-02)

User direction: improve the **website** and **Hikma Exports Google Business Profile**; **leave the Arees Perfumes Google Business Profile untouched**; make the SEO direction clear and avoid mistakes.

## 1. Assessment of the ChatGPT strategy

### Verify before acting — corrections to its claims
| ChatGPT claim | Verified reality |
|---|---|
| "Homepage displays a temporary catalogue-unavailable message" | **False today.** Homepage returns 200 with no such message; `/api/products/links` returns 200 with 404 products. Likely a stale snapshot. No action taken. |
| "Complete the four outstanding 301 redirects" | Correct. Code is pushed (`168b269`) but live still returns 200 — **host deployment/edge issue**, not missing code. |
| "Deploy the three guide title/H1 changes" | Already done. Commits `168b269` + `9d65f91` are live; titles/H1 verified on all three guides. |
| Separate brand identities / separate profiles | Aligned with owner direction. Arees GBP left untouched; Hikma GBP improved earlier. |

### Accepted recommendations
- Technical foundation first: indexability, canonicals, sitemap/robots, crawlable content, page speed, mobile, images, internal links.
- Answer-first content and visible Q&A (AEO) grounded in verified facts.
- Entity consistency and first-hand, non-commodity content (GEO).
- Genuine review strategy and original business photos for Hikma.
- Accurate structured data matching visible content; no special AI schema.
- Measure clicks/impressions/enquiries, not rankings alone.

### Rejected / deferred (would break your rules or waste effort)
- **Four new landing pages** (`/attar-perfumes/`, `/bakhoor/`, `/roll-on-attars/`, `/wholesale-attars/`): would duplicate existing `/categories/fragrance-oils`, `/categories/bakhoor`, `/categories/roll-on-attars`, `/wholesale`. Rule 3 says improve existing pages instead.
- **60–90 new articles**: mass-generated near-duplicates violate the spam policy and our quality rule. Use small batches from approved page-plan rows.
- **Unverified claims**: certifications, manufacturing claims, export destinations beyond the confirmed list, "natural/halal/skin-safe" — never publish without confirmation.
- **Copying competitor content or reviews** — prohibited.
- **Duplicate Google Business Profiles** — do not create new ones; keep the two existing distinct identities.
- Keyword targets from the plan are **untested** until validated in GSC/Keyword Planner; no volumes were invented.

## 2. Website improvement executed now

`storefront/src/data/categoryContent.js` had three public-copy strings containing "Moore St, Mannadi" / "Mannadi" — a direct conflict with the owner rule "public copy must refer to Chennai only". Fixed all three:
- CTA line → "Or visit our Chennai counter."
- Roll-on wholesale copy → "supplied wholesale by Hikma Exports from Chennai."
- Face-wash copy → "stocked in Chennai and ships across India."

All **712 tests pass**. Temporary edit permission removed; guard restored.

## 3. Hikma Exports GBP — current verified state (left healthy)

- Name: **HIKMA Exports**; website **homepage** `https://www.areesperfumes.in/` (owner-confirmed).
- Hours: Mon–Sat **10:00–20:00**, Sunday closed (owner-confirmed current; unchanged).
- Description uses "From Chennai" only; includes confirmed export destinations, MOQ, GST/IEC and WhatsApp.
- Primary category **Exporter**; secondary **Import Export Company**, **Perfume store**, **Perfume Exporter** — all relevant to the listing; no category changed without a specific owner decision.
- Services corrected: "Textiles exporters" → "Perfume and attar export"; "Designer Perfumes etc" → "Attars and fragrance oils".
- Review link obtained: `https://g.page/r/CXRI4-y2F677EBM/review` — not sent by agent.
- Remaining: genuine exterior/product photos, honest review growth, review responses, NAP verification across directories. No duplicate profile created.

**Arees Perfumes GBP: not touched** (per instruction).

## 4. Clear SEO priority order

1. **Host deployment of pushed commits** — then verify the four 301s (`/categories/10`, `/1`, `/3`, `/Roll on`). No more code needed. Do not submit sitemap or request indexing.
2. **Chennai-only public copy** — fixed in category data; scan remaining pages after deploy.
3. **Existing-page content** — improve category pages and product copy from the 401-row confirmed catalogue; do not create duplicate landing pages.
4. **AEO** — answer-first sections and visible Q&A on existing guides; FAQ schema only where visible.
5. **GEO** — consistent Organization/LocalBusiness/sameAs/NAP across site, Hikma GBP and B2B directories; first-hand export/wholesale knowledge.
6. **Hikma GBP** — genuine photos and review growth (no incentives); keep homepage as website field.
7. **Measurement** — GSC/GA4 equal-period reviews, ~4 weeks after changes; no causality claims.

## 5. Guardrails

No ranking promise, no paid data, no sitemap submission, no Indexing API, no duplicate pages/profiles, no third-party brand targeting, no Tamil/Hindi pages, no fake reviews or stock claims. Phase 1 technical foundation must finish before expanding content.
