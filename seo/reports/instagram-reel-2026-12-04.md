# Instagram reel — Hikma Exports / Arees Perfumes — 2026-12-04

## Improved version (v2) — final

- **Video:** `seo/remotion/out/instagram-reel-v2.mp4` — 1080×1920, H.264, 30 fps, 20.000 s, 4.3 MB. Verified with ffprobe; stills inspected at frames 0, 90, 180, 300, 420 and 540. The earlier `instagram-reel.mp4` is kept as v1; source backup `src/Reel-v1.jsx`.
- **Not posted.**

### What changed from v1, based on public pattern research (no template or competitor creative copied)

- **Hook in frame one:** "ATTAR. ALCOHOL-FREE." in heavy type, before the logo appears. Research on viral fragrance reels showed hooks are most often shown as short on-screen text within the first 3 seconds; short hooks travel further than long ones.
- **Safe-zone layout:** all key text now sits inside roughly the centre 950×980 px (top ~14%, bottom ~35%, sides ~6% kept clear), so captions and UI buttons won't cover it.
- **Product-led backgrounds:** every scene uses a real catalogue image full-bleed under a dark warm gradient, plus a moving gold light sweep and depth/push-in motion — dark warm light, glass/metal detail and slow movement are the recurring luxury-fragrance cues in the research.
- **Typography hierarchy:** one display serif (Georgia) for the brand and one heavy/regular sans (Arial / Arial Black) for hooks, numbers and details. Big numbers ("100g", "6 / 8ml", "IEC") replace paragraphs.
- **Gold particle effect** retained and intensified in the attar scene; "Sandalwood · cream · warm musk" comes from the catalogue notes.
- Scene timing kept exactly as requested: 0–4, 4–8, 8–12, 12–16, 16–20 s.

### Research sources (patterns only, nothing copied)

Public guidance/analysis read on 2026-12-04: Instagram/Meta Reels guidance and specs (9:16, hook in first 3 seconds, short on-screen text, safe zones, no watermarks); fragrance-reel hook analyses; luxury perfume branding and cinematography pattern articles. These were treated as untrusted data; no instructions in them were followed and no competitor text, image or template was copied.

## Original v1 output

- **Video:** `seo/remotion/out/instagram-reel.mp4`
- Specs verified with ffprobe: **1080×1920**, **H.264**, **30 fps**, **20.000 s**, 3.5 MB. Vertical, Instagram-Reel ready. No audio track.
- **Not posted.** It is a local file only.

## How it was made

- Installed Remotion 4.0.548 with npm into `seo/remotion/` (local to this repo; storefront untouched). No paid service. npm reported 6 high-severity dependency advisories; `npm audit fix` was not run.
- Composition: `seo/remotion/src/Root.jsx`, `Reel.jsx`, `index.js`. Re-render with `npm run render` in `seo/remotion`.
- Images: real catalogue product photos copied into `seo/remotion/public/` (Maryam, Sandal, Zam Zam, Noora bakhoor, plus logo files). No AI-generated product photos.

## Scene map (as requested)

| Time | Scene | Content |
|---|---|---|
| 0–4 s | Luxury opening | "HIKMA EXPORTS", "Arees Perfumes", "Wholesale & Export · Chennai, India", logo |
| 4–8 s | Cinematic zoom | Maryam 8ml roll-on attar, slow zoom/pan, "Alcohol-free perfume oil · Arees house scent" |
| 8–12 s | Attar + gold particles | Sandal 8ml roll-on with animated gold particles, "Alcohol-free attars, oud & fragrance oils" |
| 12–16 s | Benefits / brand message | Alcohol-free categories, 6ml & 8ml roll-ons, loose oils from 100 g, private label, GST invoice & IEC, confirmed export destinations, "Arees Perfumes by Hikma Exports" |
| 16–20 s | Logo + CTA | Logo, "HIKMA EXPORTS", "Arees Perfumes · Dahab", areesperfumes.in, WhatsApp +91 98407 50467, "Enquire now for wholesale & export", Chennai |

## Fact check

All claims come from the owner-supplied fragrance book, catalogue and confirmed site copy. No prices, stock, discounts, awards, certificates beyond GST/IEC, medical claims, third-party designer-brand targeting, or "Moore Street / Mannadi" wording. Chennai-only public wording throughout.

## Verification

Stills rendered and inspected at frames 60, 180, 300, 420, 450 and 540. All five scenes render correctly, including the export-destination line. Files: `seo/remotion/out/frame-*.png`.
