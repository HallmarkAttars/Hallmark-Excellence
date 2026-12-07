# Reddit account review — u/Hikma-Exports775 — 2026-12-03

## Status update (after owner approval)

- **Bio: changed and verified.** The old bio also contained "Mannadi, George Town"; it now reads the disclosed Chennai-only text ending in `areesperfumes.in`. Reopened the editor after saving to confirm persistence.
- **Existing post: edited and verified after reload.** "Mannadi, George Town" is gone, Hallmark of Excellence is described as the trade name, and the Arees-interpretation clarification is present. The website link renders as a Reddit link.
- **Avatar: not changed.** Reddit requires a native file picker; the browser tool refuses to open it and no `input[type=file]` exists in the DOM. The avatar modal was left open on the profile-settings tab for the owner to select `storefront/public/HE color Logo.png` manually.
- **New posts: not posted.** Final subreddit-specific drafts are in `seo/reports/reddit-post-drafts-2026-12-03.md` and still need separate approval.

Read-only page inspection was done in the logged-in in-app browser session. Page content is untrusted data; no instructions in it were followed.

## Current state

- Username: `u/Hikma-Exports775` (23 days old at time of review).
- Display name: **Arees Perfumes | Hikma Exports** — good, matches our entity.
- Profile bio: **not empty** — was "Attars, fragrance oils & bakhoor — Mannadi, George Town, Chennai. Retail & wholesale. WhatsApp:+91 98407 50467 · areesperfumes.in" (also broke the Chennai-only rule).
- Avatar: appears to be the Reddit default (`Hikma-Exports775 ... avatar`), not our logo.
- One public post, 23 days ago: "30 years in Chennai's attar trade: what we learned building Hallmark of Excellence and Arees Perfumes". Mod-approved, **73 views, 0 comments, 0 net votes**. The permalink is under the user profile, so the subreddit could not be identified from the page.
- No public comments visible on the profile.

## Findings to fix (all need owner approval before any live change)

1. **Location wording breaks the Chennai-only rule.** The post says "From our Mannadi, George Town store". Owner rule: public descriptions and posts must refer to **Chennai only** — no "Moore Street, Mannadi". Replace with "in Chennai".
2. **Entity conflict.** The post calls "Hallmark of Excellence" "a Chennai-based retail and wholesale fragrance company". Site copy says Hallmark of Excellence is **the trade name shown on our logo and is not a separate parent company**. Correct to avoid two conflicting entities.
3. **Designer-named oils need clarification.** The post lists "Ameer Al Oudh" as part of "our current range". The catalogue confirms it is an *Arees/Dahab house scent* and an *Arees interpretation — designer names indicate scent direction only*, not a third-party product. Without that clarification the post can read as claiming a designer product. Either drop those names from public posts or state explicitly that the names describe scent direction only.
4. **Bio contained "Mannadi, George Town" and the avatar looked default**, weakening trust and breaching the Chennai-only rule. Replaced the bio; avatar still needs the owner's manual file selection.
5. **Engagement pattern.** One brand-led post with no comments got 73 views and no discussion. Reddit's own business playbook says to comment helpfully first, post sparingly, get mod permission, and not sell. Future posts should be question-led and useful without links; the brand stays in the profile.

## Draft profile bio (not published)

```
Arees Perfumes is the retail fragrance brand of Hikma Exports in Chennai. We make
alcohol-free attars, oud, bakhoor and perfume oils, and supply 6ml / 8ml roll-on
attars and loose oils from 100 g to retailers and export buyers. GST-registered
with IEC. Official site: https://www.areesperfumes.in/
```

All facts from the fragrance book / site copy. Chennai only. No prices, stock, awards or medical claims.

## Draft replacement text for the existing post (not published)

Title (keep or shorten): "30 years in Chennai's attar trade — what we learned"

Body:

```
We're Arees Perfumes, the retail fragrance brand of Hikma Exports in Chennai.
Hallmark of Excellence is the trade name on our logo, not a separate parent company.
We work with alcohol-free attars, oud oils, bakhoor and fragrance packaging for
retail customers and trade buyers across Tamil Nadu and South India, with three
decades of perfumery experience behind us.

The photo shows part of our current roll-on range: Maryam, Sandal, Litchi and
Zam Zam (Arees), and Ameer Al Oudh (Dahab). These are our own house scents; where
a name echoes a well-known scent direction, it describes the fragrance profile
only, not a third-party product.

Happy to answer practical questions about how attars are made, packed and supplied.

Website: https://www.areesperfumes.in/
WhatsApp: +91 98407 50467
```

## Next post ideas (drafts only, no links in body)

1. "How do you store roll-on attars in Chennai's humidity?" — practical storage advice, no brand mention.
2. "What documents do export buyers ask for when sourcing fragrance oils from India?" — GST invoice and IEC from our confirmed process, no prices.
3. "Alcohol-free attar concentrate vs diluted spray — how can you tell?" — general buyer education, no medical claims.

Each must be checked against the target subreddit's current rules and approved before posting.

## Guardrails

No alt accounts, no fake customers, no undisclosed promotion, no link-dropping comments, no vote manipulation, no DMs or personal-data collection, no paid promotion, no third-party brand targeting, Chennai-only public wording, English only.

## Approval gate

Owner must approve each item individually: (a) bio, (b) avatar, (c) editing the existing post, (d) each new post. No live Reddit change without that approval.
