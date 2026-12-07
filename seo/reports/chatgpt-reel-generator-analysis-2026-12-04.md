# Analysis: ChatGPT "Arees Perfumes AI Reel Generator" prompt — 2026-12-04

## Verified environment (ran the three requested commands)

| Command | Actual output |
|---|---|
| `node --version` | `v24.20.0` |
| `npm --version` | `11.19.0` |
| `opencode --version` | `opencode v2.4.2` |

**ChatGPT's premise is outdated:** it assumes OpenCode V1.18.25 and recommends avoiding a V1/V2 mix. The owner already upgraded to **V2 (2.4.2)** — confirmed in `seo/state.json` (`"opencode": "v2"`) and by the version command above. No V1 configuration needs protecting.

## What the ChatGPT plan gets right

- Remotion + React with frame-based animation, 1080×1920 / 9:16 / 30 fps / 20 s / H.264 — matches our existing setup exactly.
- Reusable compositions and an `out/` render folder.
- Hook-first thinking, cinematic slow zoom, fade transitions, gold light, animated typography.
- "Do not download copyrighted commercial music" and "optional local audio assets."
- "Use the actual image files supplied"; "do not introduce competitor logos."
- Caption + hashtags as part of the deliverable.

## What is wrong or risky in the plan

1. **Duplicate project.** It asks to create `C:\Arees-Reel-Generator\arees-reels` with `npx create-video@latest`. A working Remotion project already exists at `seo/remotion/` with three rendered versions, local open-source fonts, and verified assets. Creating a second project would duplicate dependencies and split the source of truth. We reused the existing project.
2. **Generic unbranded stock image as the product.** The plan offers an OpenAI-hosted "Luxurious Oud Perfume Still Life" for a demo. Using an unbranded stock image in an Arees advertisement risks misleading viewers about what is actually sold. Our rules require product facts from the catalogue; we used the owner's **real catalogue product photographs** instead. The Hikma-branded image the plan says "do not use" was also correctly excluded.
3. **"Do not recreate the logo" — unnecessary caution.** We have the owner's actual logo files (`HE white Logo.png`, `HE color Logo.png`), so no invented or redrawn logo is needed.
4. **"DISCOVER THE ART OF FRAGRANCE" scene.** A generic aspirational line that does not carry the wholesale/export priority. Our v3 uses verified business facts instead (MOQ from 100 g, 6/8ml packs, GST/IEC, destinations).
5. **Missing social links.** The plan's closing scene has only the brand and website. The owner explicitly wants the other social profiles represented. This is the gap our v4 fills.
6. **New-project skills check** (`npx remotion skills add`) is not needed for the existing project; Remotion is already installed and rendering.

## Reel best-practice patterns confirmed from public sources (patterns only — no creative copied)

- Hook as short on-screen text within the first 3 seconds; text alone outperforms a spoken hook.
- Key text inside the centre safe zone: roughly top 14%, bottom 35%, sides 6% free.
- Vertical 9:16, high resolution, no watermarks, short overlays (two lines max).
- Dark warm light, glass/metal detail, slow motion and film grain are recurring luxury-fragrance cues.
- Full links belong in the **caption**; on-screen text stays short.

## Deliverable decision

- Keep the original conversation's **v3** reel (`out/instagram-reel-v3.mp4`) untouched — it already applies light sweep, grain, local fonts and multi-photo crossfades.
- Add a separate **v4** variant with new, uniquely named source files (`Reel-v4.jsx`, `Root-v4.jsx`, `index-v4.js`) and output `out/instagram-reel-v4-links.mp4` so nothing the original was working on is overwritten.
- Full social URLs go in the post caption; the end card shows the handles plus the website and WhatsApp.

## v4 delivered

- **Video:** `seo/remotion/out/instagram-reel-v4-links.mp4` — 1080×1920, H.264, 30 fps, 20.000 s, 8 MB (verified with ffprobe).
- **Source:** new files only — `src/Reel-v4.jsx`, `src/Root-v4.jsx`, `src/index-v4.js`. The original conversation's `Reel.jsx` (v3) and its MP4 were **not modified**.
- **End card:** website, WhatsApp, `Instagram @hikma_exports`, `LinkedIn · Reddit · Facebook · Google`, CTA and Chennai — all inside the Reels safe zone. Verified in `out/v4-frame-540.png`.
- **Caption + all full links:** `seo/reports/instagram-reel-v4-caption.md`.
- **Not posted.** Upload from the Instagram mobile app; web posting is unavailable in this session.

No package install, paid API, deploy, commit or push was performed for this analysis. Rendering used the already-installed Remotion project.
