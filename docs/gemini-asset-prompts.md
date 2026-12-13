# Gemini prompts: Vivid v2 assets (light, glass, glow)

Vivid v2 is quiet by default. Screens are neutral, and colour appears as light only on a screen's one moment: earnings, a milestone, onboarding, a payout sent. Code already draws that light (the `.v-hero` / `.v-aura` field in `packages/vivid/vivid.css`). Gemini adds what code can't draw well:

- **Moment backdrops:** richer light sculptures for full-screen moments.
- **Glass objects:** for icons and achievements.
- **Textures:** fluted glass and similar.

Module icons (DM, Store, Calls, Tips and every other module) have their own white-background set: see [gemini-module-icons.md](gemini-module-icons.md).

The v1 "jelly candy" prompts are retired. Don't generate glossy plastic, cartoon toys or gold coins.

## How to use these

1. Paste the **style block** first, then one prompt. Gemini 2.5 Flash Image ("Nano Banana") or Imagen 4. Ask for **4K**.
2. Save results in `docs/gemini-raw/` under the name given in each heading.
3. **Everything is generated on pure black, and nothing is cut out.**
   - Icons and objects sit on Vivid's dark tiles and auras, which are dark in light mode too.
   - Composite them with `mix-blend-mode: screen` and the black disappears while the glow survives. A white-background cutout would lose the glow.
   - Crop sheets into cells with ImageMagick:
   ```
   magick docs/gemini-raw/sheet-niches.png -crop 4x3@ +repage +adjoin packages/vivid/assets/niche-%02d.png
   ```
   Then run `node scripts/sync-vivid.mjs`.
4. Keep the light **inside** each object. The camera never sees a floor, a room or a reflection.

## What to watch for
- **Text:** none, apart from the numerals noted in sheet 2. Regenerate anything with stray letters.
- **Restraint:** each object carries one hue, plus a hint of its partner hue. If Gemini makes a rainbow, add "single hue" and regenerate.
- **Consistency:** keep the style block every time, or the set won't match.

---

## Style block (paste before every prompt)
```
Minimal 3D objects made of frosted, slightly refractive glass, lit from inside by a soft emissive glow, photographed on a pure black background. The light is the subject: a hot bright core fading into saturated colour, then into darkness, with a gentle bloom and very fine film grain. Smooth rounded forms, simple silhouettes, no bevel clutter, no cartoon faces, no plastic or candy gloss, no metallic chrome, no gold. Matte frosted surfaces with a faint inner refraction, like lit glass sculpture or a neon tube seen through frosted acrylic. Colour palette, one hue per object, chosen from: lime #a8ff3e (with a teal #19d3a2 edge), hot pink #ff2e88 (with an orange #ff6a2b edge), violet #7d5cff (with a blue #2f6bff edge), cyan #26e0d0 (with a blue #2f6bff edge), sun yellow #ffcc2e (with an orange #ff5b1f edge), orange #ff5b1f (with a pink #ff2e88 edge). Background pure flat black #000000, no floor, no horizon, no reflection, no vignette shapes. Camera: straight-on, centred, all objects at the same scale. No text, no letters, no logos, no watermark. Crisp, high detail.
```

---

## 1. Moment backdrops (`moment-<hue>.png`, 4 images, 9:19.5 portrait)
Used for: full-screen moments (onboarding, payout sent, milestone unlocked, invite accepted), behind white type and a white pill button. They replace the CSS aura when present.
```
A tall abstract light field for a phone screen: one large soft glowing form in the upper half (a loose ring of light, like a neon halo seen through frosted glass), its bright core near the top right, bleeding into a second, dimmer glow in the partner hue lower left. The bottom 40% of the image falls off into near-black so white text can sit there. Hue: <lime | pink | violet | cyan>. Heavy blur and bloom, fine grain, no hard edges anywhere.
```
Make one per hue: lime (money), pink (social), violet (rewards), cyan (local, used by Hyperlocal).

## 2. Achievement objects (`sheet-achievements.png`, 4 × 2 grid, 1:1)
Used for: milestone unlocked screens, profile milestones, leaderboard #1. One object per tier.
```
A 4 by 2 grid of eight separate glowing glass objects, evenly spaced, each centred in its own cell on black:
1 a soft five-point star with rounded tips, lime;
2 a thick ring, like a glowing donut of frosted glass, cyan;
3 a rounded lightning bolt, sun yellow;
4 a smooth flame shape, orange;
5 a faceted but soft gem, violet;
6 a heart, pink;
7 a small rocket with rounded fins, lime;
8 a crown with three rounded points, violet.
```

## 3. Creator niche icons (`sheet-niches.png`, 4 × 3 grid, 1:1)
Used for: the onboarding interest picker, campaign filters, Explore. Shown on dark squircle tiles.
```
A 4 by 3 grid of twelve separate small glowing glass objects, evenly spaced, each centred in its own cell on black, in this order:
1 fashion: a coat hanger, pink;
2 beauty: a lipstick, pink;
3 food: a bowl with chopsticks, orange;
4 tech: a phone, cyan;
5 travel: a suitcase, sun yellow;
6 fitness: a dumbbell, lime;
7 gaming: a game controller, violet;
8 music: headphones, violet;
9 café: a coffee cup with a wisp of steam, orange;
10 finance: an upward arrow growing from a bar, lime;
11 lifestyle: sunglasses, sun yellow;
12 parenting: a baby bottle, cyan.
Each object simple enough to read at 40 pixels.
```

## 4. Feature icons (`sheet-features.png`, 4 × 3 grid, 1:1)
Used for: Home shortcuts, empty states, status screens. Line icons stay in the tab bar and lists; these are for moments only.
```
A 4 by 3 grid of twelve separate small glowing glass objects, evenly spaced, each centred in its own cell on black, in this order:
1 campaign: a megaphone, pink;
2 submit: a paper plane, lime;
3 reel: a play triangle inside a rounded square, violet;
4 wallet: a wallet, lime;
5 trophy: a trophy cup, sun yellow;
6 boost: a lightning bolt, pink;
7 chat: a speech bubble, cyan;
8 calendar: a calendar page, orange;
9 verified: a rounded badge with a check mark, cyan;
10 invite: an envelope, violet;
11 link: two linked rings, cyan;
12 views: an eye, violet.
```

## 5. Hyperlocal objects (`sheet-local.png`, 3 × 2 grid, 1:1)
Used for: Hyperlocal category tiles and pass/ticket moments. Cyan leads; sun marks passes.
```
A 3 by 2 grid of six separate small glowing glass objects, evenly spaced, each centred in its own cell on black, in this order:
1 a map pin, cyan;
2 a coffee cup, cyan;
3 a ticket stub with a notched edge, sun yellow;
4 a shopping bag, orange;
5 a croissant, sun yellow;
6 a storefront awning, cyan.
```

## 6. Textures (`texture-fluted.png` and `texture-glow-grain.png`, 1:1, tileable)
Used sparingly: the Pro / invite pass card, and the share card that leaves the app.
```
A seamless tileable texture of vertical fluted (ribbed) glass in front of a soft out-of-focus colour light, so the light is broken into thin vertical bands. Dark overall, colour only in the middle third. Hue: violet with a blue edge. No objects, no text.
```
```
A seamless tileable texture of very fine film grain over pure black, with a barely visible, even, soft light leak. Used as an overlay at low opacity. No objects, no text.
```

## 7. Empty states (`sheet-empty.png`, 3 × 1 grid, 3:1)
Used for: no submissions yet, no payouts yet, no nearby cafés. Quiet: these sit on a neutral screen, not an aura.
```
A 3 by 1 row of three separate dim glowing glass objects on black, each centred in its own cell, light at about half intensity (calm, not celebratory):
1 an empty open tray, violet;
2 an empty wallet, lime;
3 a map pin with a small question mark shaped from a curved line, cyan (no letters).
```
