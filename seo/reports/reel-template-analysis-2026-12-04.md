# Reel Studio template analysis — 2026-12-04

## What the supplied HTML template does well (design patterns, not code to copy)

| Element in template | Why it works | How we will use it in our Remotion reel |
|---|---|---|
| Photo slots + crossfade + Ken Burns zoom/drift | Real product photography carries the reel; slow movement reads as premium | Multiple real catalogue images per scene with staggered crossfades and slightly different scale/drift |
| Dark warm palette (gold #d4af37, amber, ember) on near-black | Luxury fragrance cue; high contrast for text | Warm amber key-light gradient, gold accents, deep shadow vignette |
| Marcellus / Cormorant Garamond / Jost typography | Serif display for brand, clean sans for information | Download local open-source font files and use the same hierarchy (no remote font dependency at render) |
| Film grain + aurora glow + light sweep | Adds texture so frames feel photographed, not computer-generated | SVG noise grain overlay, blurred gold/ember glow orbs, moving light sweep |
| Instagram safe-zone guides (top 14%, bottom 35%, sides 6%) | Keeps key text clear of UI | All key text inside the centre safe area |
| Real-time canvas export, no upload/account | Local, private, free | Render locally with Remotion — already done |
| Editable caption + hashtags panel | Post copy is part of the asset | Supply a final caption and hashtags alongside the MP4 |

## What to avoid / improve

- The template's UI chrome (console, sliders, tabs) must never appear in the exported video.
- Uniform timing can feel mechanical. Use slightly irregular beat lengths and stagger text reveals so it reads like an edited film.
- Don't put long paragraphs on screen — the template's caption is for the post, not the video.
- Avoid over-templating: vary composition per scene (centred hero, offset crop, three-image collage, closing card).
- No invented claims, prices, stock, awards or third-party designer-brand targeting. Chennai-only public wording.

## Output delivered

- **Final video:** `seo/remotion/out/instagram-reel-v3.mp4` — 1080×1920, H.264, 30 fps, 20.000 s, 8 MB. Verified with ffprobe and frame stills (0, 90, 180, 300, 450, 540).
- **Caption + hashtags:** `seo/reports/instagram-reel-v3-caption.md`.
- **Source:** `seo/remotion/src/Reel.jsx` (v3). Previous versions kept as `Reel-v1.jsx` and `Reel-v2.jsx`, with `instagram-reel.mp4` and `instagram-reel-v2.mp4`.
- **Fonts:** open-source Google Fonts stored locally in `seo/remotion/public/fonts` (Marcellus, Cormorant Garamond normal/italic, Jost variable) — no remote font dependency at render.
- **Not posted.** Upload from the Instagram mobile app.

v3 applies every adopted pattern: two/three-photo crossfades per scene, Ken Burns drift, warm colour grading, SVG film grain, aurora glow, light sweep, gold particles, safe-zone typography and a three-font hierarchy with irregular text reveals. No template code was copied and no third-party creative was reused.
