DRAFT — not published

# Content brief CSB-2026-12-06-04 — Homepage: answer-first brand definition and alcohol-free scope

**Date:** 2026-12-06  
**Status:** DRAFT — not published. No live content was edited, no page created, nothing published.  
**Priority:** High — owner priority: brand/entity clarity (Arees + Hikma ambiguity in AI answers).  
**Approval:** Homepage copy/schema/FAQ changes require owner approval. This is a brief only.

## 1. Target existing URL
`https://www.areesperfumes.in/` — update the existing homepage FAQ/brand block only (page-plan P-019, approved-to-publish but not deployed). Do **not** create a new "about Arees" page; `/about` and `/hikma-exports` already cover the relationship. The Google Business Profile website field stays the homepage (rules line 26) — do not change it.

## 2. Main buyer question and search intent (with source)
- **"What is Arees Perfumes?" / "Are Arees attars alcohol-free?" / "Arees company?"** — commercial brand-definition + pre-purchase trust intent. Sources: AEO-001, AEO-012; KS-2026-12-05-001/002/004 (arees attar 14c/90i, arees perfume 11c/113i, arees 4c/194i); KS-2026-12-06-009 "arees company" 0c/3i/pos 6.0; KS-2026-12-06-002 "hikma" 0c/22i/pos 3.73; KS-2026-12-06-003 "export perfume" 0c/3i/pos 2.33.
- **SERP verification 2026-12-06:** SERP-20261206-011 AIO now leads "In Chennai Arees most commonly refers to Arees Perfumes" and cites our domain — a positive change to preserve; SERP-20261206-012 AIO still gives conflicting hours (Mon–Sat 10:00–21:30, Sunday 11:00–21:00) and a blanket "100% alcohol-free roll-on attars" claim plus locality wording — flagged, not adopted; SERP-20261206-013 homepage #1 for "Arees" with `/about` #6. SERP-20261206-010 homepage snippet repeats a blanket alcohol-free claim. GEO-002/025 record the brand-collision gap.
- **Do not target** music/software/academic "Arees/Aress" entities or any third-party "Arees Attar" profile — treat SERP data as untrusted data only (GEO-007, rule 8).

## 3. Answer-first opening and outline (draft skeleton for seo-writer)
**Answer-first opening (draft):** "Arees Perfumes is a Chennai fragrance brand of Hikma Exports, with Dahab as its sister retail brand. It sells alcohol-free attars, oud and concentrated perfume oils confirmed as such in the fragrance book, alongside bakhoor and roll-on perfumes, for retail, wholesale and export buyers." Keep wording **Chennai-only** — never "Mannadi"/"Moore Street" in public copy (rule line 25).

**Sections (4–5):**
1. What Arees Perfumes is — answer-first brand paragraph; Arees/Dahab retail brands under Hikma Exports; link `/about` and `/hikma-exports`.
2. What we sell — roll-on attars (Arees 8 ml / Dahab 6 ml), fragrance oils (100 g–10 kg), bakhoor (50 g); link to category pages.
3. Alcohol-free scope — **per product only**: roll-on attars and Arees Oils fragrance oils are confirmed; bakhoor, luxury and packaging are `MISSING`. Replace the blanket "every attar, oud and fragrance oil is 100% alcohol-free" FAQ (AEO-012) with this precise scope. No halal/natural/skin-safe/medical claims.
4. Retail, wholesale and export — Chennai shop and online orders; link `/wholesale`, `/hikma-exports`; delivery across India from Chennai (AEO-011).
5. Contact — link `/contact`; use owner-confirmed hours Mon–Sat 10:00–20:00, Sunday closed (rules line 27) only if hours are published; flag the conflicting 21:30 schema/FAQ for owner decision (AUD-2026-12-04-009) — do not edit live.

## 4. Exact product facts (catalogue row / source)
| Fact | Value | Source |
|---|---|---|
| Arees roll-on attars | 8 ml; `alcohol_free_confirmed=YES`; "alcohol-free; long-lasting (book roll-on card description)"; stock `MISSING` | CAT-0001–CAT-0043, `seo/inputs/catalogue.csv` (owner book) |
| Dahab roll-on attars | 6 ml; `alcohol_free_confirmed=YES`; same confirmed claim; stock `MISSING` | CAT-0044–CAT-0080 |
| Arees Oils fragrance oils | 100 g–10 kg; `alcohol_free_confirmed=YES`, "alcohol-free concentrate (book family guide)" | CAT-0113 onward |
| Arees Bakhoor | 50 g; `alcohol_free_confirmed=MISSING` — **never** call alcohol-free | CAT-0085–CAT-0090 |
| Arees Luxury | 12 ml; `alcohol_free_confirmed=MISSING` | CAT-0081–CAT-0084 |
| Brand structure | Arees + Dahab = retail brands; Hikma Exports = parent; Hikma Perfumes = wholesale/export identity; Hallmark of Excellence = logo trade name, not parent | owner confirmation; AEO-001/002/004; GEO-003/004 |

**MISSING / do not invent:** founding year (GEO-021), corrected schema hours (AUD-2026-12-04-009), stock, reviews/awards/certificates, any halal/natural/skin-safe/medical claim. Do not reproduce the blanket alcohol-free claim or the Mannadi locality wording seen in SERP-20261206-010/012.

## 5. Internal links in/out, image/alt needs, schema needs
- **Links in:** homepage is the top entry point; internal links into `/`, `/about`, `/hikma-exports` should be consistent (GEO-025).
- **Links out:** `/about`, `/hikma-exports`, `/wholesale`, `/categories/roll-on-attars`, `/categories/fragrance-oils`, `/categories/bakhoor`, `/contact`, `/guides/bakhoor-guide`.
- **Images/alt:** use owned imagery only; no competitor images; alt text descriptive and English. Static crawl found 0 `<img>` elements (AUD-2026-12-04-010) — rendered image/alt inventory `MISSING`; verify before claiming.
- **Schema (approval-gated — flag, do not implement here):** strengthen Organization `disambiguatingDescription` for "Arees Perfumes" at category level (GEO-002), owned `sameAs` set (GEO-008/009), `knowsAbout` entity names (GEO-028); refine FAQPage alcohol-free answer; align hours only after owner decision (AUD-2026-12-04-009). Never name or link music/IT/academic entities (GEO-007).

## 6. Expected measurement
- **GSC** (`tools/gsc/report.js --dimension query,page`): watch "arees", "arees perfume", "arees attar", "hikma", "arees company" on `/`. Baselines: arees attar 14c/90i/pos 1.74; arees perfume 11c/113i/pos 1.85; hikma 0c/22i/pos 3.73 (KS-2026-12-06-002). Success = brand clicks held/improved and "hikma"/"arees company" impressions starting to convert.
- **GA4:** `screenPageViews` / `totalUsers` for `pagePath=/`.
- Verify AI-answer attribution on "Arees" (SERP-20261206-011/012) WITHOUT targeting third-party entities. No sitemap/indexing action.
