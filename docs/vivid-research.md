# Vivid: design direction research

Research notes for Solo's "Vivid" mobile UI direction: saturated colour with a glossy, jelly-like material, sitting on a deep neutral base. It covers campaigns, payouts, bio pages and café collabs, and has to work in dark and light themes.

---

## 1. The direction in 5 bullets

1. **Dark neutral stage, candy-coloured actors.** The near-black base stays quiet. Saturated jelly colour goes only on things the user can tap or earn: CTAs, payouts, milestones, live campaigns. Robinhood's refresh works the same way ("black, white and neutrals, with purposeful pops of Robin Neon").
2. **One material, everywhere.** Every coloured object is the same "jelly": a translucent candy body, a soft specular highlight top-left, an inner glow near the rim, and a coloured (not grey) drop shadow. Buttons, badges, coins and tiles all share this lighting recipe, so the app reads as one world.
3. **Colour carries the hierarchy.** Each hue has a job: lime = money and primary action, pink = social and content, violet = rewards and milestones, cyan = discovery and local (café), yellow = tickets, passes and share cards, orange = urgency and deadlines. Users learn the code, which lets us cut labels.
4. **Bento, content-led, consumer-first.** Modular tiles of mixed sizes. Creator content and brand imagery fill the big cells, and jelly objects sit in the small ones. No dense SaaS tables. One hero tile per screen.
5. **Raster 3D for delight, CSS for the system.** Rendered chrome and jelly objects (coins, trophies, milestone badges) do the emotional work. CSS gradients and shadows handle every repeatable surface, so theming and hue swaps stay cheap.

---

## 2. Reference list

| # | Reference | What to take from it |
|---|---|---|
| 1 | CRED design: https://cred.club/design | An Indian consumer-fintech reference for bold, opinionated, premium-playful UI on black. |
| 2 | CRED NeoPOP: https://cred.club/neopop | Tactile, raised buttons with a clear "press" affordance. Borrow the confidence, not the flat bevels. |
| 3 | neopop-web repo: https://github.com/CRED-CLUB/neopop-web | How a pop design system packages buttons, tags and toggles as tokens. |
| 4 | Apple Liquid Glass announcement: https://www.apple.com/newsroom/2025/06/apple-introduces-a-delightful-and-elegant-new-software-design/ | Specular highlights that react to motion, and controls as a floating layer above content (our tab bar). |
| 5 | "Liquid Glass, fragile UX" (UX Collective): https://uxdesign.cc/liquid-glass-fragile-ux-and-why-i-wanted-2-weeks-before-writing-about-it-5dccafb5c28f | Users literally call it "jelly" and "glossy hard candy". It also covers the legibility risks to avoid. |
| 6 | Creative Bloq, stop the glass obsession: https://www.creativebloq.com/web-design/ux-ui/its-time-to-stop-the-apple-inspired-obsession-with-glass-ui-before-it-starts | A counterpoint: glass on everything hurts readability. Ration it. |
| 7 | daisyUI material/dimensional trends: https://trends.daisyui.com/material-dimensional-ui/ | Taxonomy of Y2K chrome, translucent shells, clay and glass. Useful for naming our style. |
| 8 | daisyUI 2026 UI trends: https://trends.daisyui.com/ui-design-trends-2026/ | Shows where glossy, dimensional styles sit in current trends. |
| 9 | Smashing, Claymorphism: https://www.smashingmagazine.com/2022/03/claymorphism-css-ui-design-trend | The inset-shadow plus outer-shadow recipe for soft 3D bodies in pure CSS. |
| 10 | Hype4, claymorphism in CSS: https://hype4.academy/articles/coding/how-to-create-claymorphism-using-css | Step-by-step layered inset shadows, the core of the jelly tile. |
| 11 | Framer Bouncy Jelly Buttons: https://www.framer.com/marketplace/components/bouncy-jelly-buttons | Glass-jelly gradients with depth, plus bounce physics on press. |
| 12 | Framer Jelly Button: https://www.framer.com/marketplace/components/jelly-button/ | A glare highlight sweep for a glossy sheen. |
| 13 | CodePen jelly keyframes (alphardex): https://codepen.io/alphardex/pen/NWqEdKz | Squash-and-stretch scaleX/scaleY keyframes for press feedback. |
| 14 | CodePen SVG goo (ines): https://codepen.io/ines/pen/oeZdYv | A gooey merge filter for blobby jelly transitions (use sparingly). |
| 15 | OpenReplay, holographic effects in CSS: https://blog.openreplay.com/creating-holographic-effects-css/ | Layered linear and conic gradients for iridescent foil, with OKLCH for smooth hue shifts. |
| 16 | Frontend Masters, Grainy Gradients: https://frontendmasters.com/blog/grainy-gradients/ | feTurbulence grain to stop banding on big dark gradients. |
| 17 | Josh Comeau, Designing Shadows: https://www.joshwcomeau.com/css/designing-shadows | Layered, tinted shadows and a consistent light source, which is essential for coloured glow. |
| 18 | Duolingo colour guidelines: https://design.duolingo.com/identity/color | Colour-driven hierarchy, and the rule that shadows must be a darker shade of their base, never grey. |
| 19 | Duolingo shape language: https://blog.duolingo.com/shape-language-duolingos-art-style/ | How one consistent illustration language (rounded, chunky) scales across a product. |
| 20 | Family wallet UX write-up: https://news.lavx.hu/article/redefining-crypto-ux-how-family-wallet-masters-simplicity-fluidity-and-delight | Delight moments (confetti, QR ripple, tumbling tokens) and trays for our QR victory pass and payout flows. |
| 21 | Robinhood new visual identity: https://robinhood.com/newsroom/a-new-visual-identity | A neutral base with one neon accent, the model for "colour only where it matters". |
| 22 | Figma Glassmorphism resource: https://www.figma.com/resource-library/glassmorphism/ | Glass-effect parameters for designers mocking up the tab bar and sheets. |

---

## 3. Colour proposal

### Neutrals

| Token | Dark theme | Light theme |
|---|---|---|
| `bg` | `#0B0A10` | `#F6F4FA` |
| `surface` | `#15131C` | `#FFFFFF` |
| `raised` | `#1F1C29` | `#EEEAF5` |
| `line` | `#2E2A3B` | `#DCD6E8` |
| `ink` | `#F5F3FA` | `#14121A` |
| `muted` | `#A39FB3` | `#5E5970` |

Neutrals are slightly violet-tinted, so the jelly hues glow instead of looking pasted onto pure grey.

### Jelly hues (base / highlight / deep)

| Hue | Role | Base | Highlight | Deep |
|---|---|---|---|---|
| Lime | money, primary CTA (current brand) | `#96FF43` | `#D4FF9E` | `#2E7D12` |
| Pink | social, content, creators | `#FF3D9A` | `#FFA3D0` | `#B0105E` |
| Violet | rewards, milestones, levels | `#8B5CFF` | `#C7B0FF` | `#4B22B8` |
| Cyan | discovery, local and café | `#22E3D0` | `#A6FFF5` | `#08706B` |
| Yellow | tickets, passes, share cards | `#FFD53D` | `#FFF0A3` | `#8A5A00` |
| Orange | deadlines, live, urgency | `#FF6B3D` | `#FFB79E` | `#C2340F` |

The gradient goes highlight, then base, then deep (top-left to bottom-right). In the light theme, the **deep** shade doubles as the text and icon colour for that hue on white.

**Primary is a token, not a hue.** Define `--primary`, `--primary-hi` and `--primary-deep` as aliases of one hue (lime by default). Every component uses `--primary*`, so changing the brand to pink or violet is a three-line change.

```css
:root { --primary: var(--lime); --primary-hi: var(--lime-hi); --primary-deep: var(--lime-deep); --on-primary: #0B0A10; }
/* swap: */
[data-brand="pink"] { --primary: var(--pink); --primary-hi: var(--pink-hi); --primary-deep: var(--pink-deep); --on-primary: #0B0A10; }
```

### Contrast check (WCAG ratio, AA body text needs 4.5)

- Dark: ink on bg 17.9. Muted on bg 7.7, on raised 6.5.
- Light: ink on bg 17.0. Muted on bg 6.1, on raised 5.7.
- **Text on jelly fills: use dark ink (`#0B0A10`) on every base.** Ratios: lime 15.7, yellow 13.9, cyan 12.2, orange 7.0, pink 6.0, violet 4.8. White on pink (3.3) and white on violet (4.1) **fail**. If white text is needed, put it on the deep shade (white on violet-deep 9.5, on pink-deep 6.8).
- Hue as text on dark bg: all pass AA. Violet is the weakest at 4.8, so use violet-hi for small text.
- Deep shades as text on white: all are 5.2 or higher. Don't use the base hues as text on light backgrounds; lime, cyan and yellow fail badly.

---

## 4. Material recipes

Shared: one light source at the top-left, and shadows tinted with the object's own deep hue.

### Jelly button

```css
.jelly-btn {
  --c: var(--primary); --hi: var(--primary-hi); --dp: var(--primary-deep);
  color: var(--on-primary); border: 0; border-radius: 999px; padding: 14px 24px;
  background:
    radial-gradient(120% 80% at 30% 0%, color-mix(in oklab, var(--hi) 90%, white) 0 30%, transparent 55%), /* specular */
    linear-gradient(180deg, var(--c), color-mix(in oklab, var(--c) 70%, var(--dp)));
  box-shadow:
    inset 0 2px 1px rgb(255 255 255 / .55),          /* top rim highlight */
    inset 0 -6px 12px color-mix(in oklab, var(--dp) 60%, transparent), /* inner depth */
    inset 0 0 0 1px rgb(255 255 255 / .18),
    0 8px 24px -6px color-mix(in oklab, var(--c) 70%, transparent);    /* coloured glow */
  transition: transform .18s cubic-bezier(.3,1.6,.5,1);
}
.jelly-btn:active { transform: scale(.94, .9); }           /* squish */
@keyframes jelly { 30%{transform:scale(1.08,.9)} 50%{transform:scale(.94,1.06)} 70%{transform:scale(1.03,.97)} 100%{transform:scale(1)} }
.jelly-btn.released { animation: jelly .45s ease-out; }
@media (prefers-reduced-motion: reduce) { .jelly-btn, .jelly-btn.released { animation: none; transition: none; } }
```

### Glossy card (bento tile, dark)

```css
.gloss-card {
  border-radius: 28px; position: relative; overflow: hidden;
  background:
    radial-gradient(80% 60% at 0% 0%, color-mix(in oklab, var(--c, var(--violet)) 35%, transparent), transparent 70%),
    linear-gradient(160deg, var(--raised), var(--surface));
  box-shadow: inset 0 1px 0 rgb(255 255 255 / .08), 0 20px 40px -20px rgb(0 0 0 / .6);
}
.gloss-card::after { /* grain against banding */
  content:""; position:absolute; inset:0; pointer-events:none; opacity:.08; mix-blend-mode:overlay;
  background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
}
```

### Jelly badge / milestone tile (translucent candy)

```css
.jelly-badge {
  width: 72px; aspect-ratio: 1; border-radius: 24px; display: grid; place-items: center;
  font: 800 24px/1 var(--display); color: #fff;
  background:
    radial-gradient(60% 40% at 35% 18%, rgb(255 255 255 / .75), transparent 70%),     /* specular blob */
    radial-gradient(90% 90% at 50% 100%, var(--hi), transparent 60%),                 /* inner glow from below */
    linear-gradient(145deg, var(--c), var(--dp));
  box-shadow:
    inset 0 0 0 1.5px rgb(255 255 255 / .25),
    inset 0 -10px 18px color-mix(in oklab, var(--dp) 80%, transparent),
    0 10px 28px -8px var(--c);
  text-shadow: 0 2px 0 var(--dp);
  outline: 2px dotted color-mix(in oklab, var(--hi) 70%, transparent); outline-offset: 6px; /* dotted glow ring */
}
```

### Chrome / iridescent coin

```css
@property --a { syntax: "<angle>"; inherits: false; initial-value: 0deg; }
.chrome-coin {
  width: 56px; aspect-ratio: 1; border-radius: 50%;
  background:
    radial-gradient(40% 30% at 35% 25%, #fff, transparent 70%),
    conic-gradient(from var(--a), #FFA3D0, #C7B0FF, #A6FFF5, #D4FF9E, #FFF0A3, #FFA3D0);
  box-shadow: inset 0 -4px 8px rgb(0 0 0 / .35), inset 0 3px 4px rgb(255 255 255 / .6), 0 6px 16px -4px rgb(139 92 255 / .6);
  animation: spin-hue 6s linear infinite;
}
@keyframes spin-hue { to { --a: 360deg; } }
@media (prefers-reduced-motion: reduce) { .chrome-coin { animation: none; } }
```

For hero coins, use a rendered PNG instead. The CSS coin is for small inline tokens.

### Glass tab bar (floating)

```css
.tabbar {
  position: fixed; inset: auto 16px 16px; height: 64px; border-radius: 32px;
  background: color-mix(in oklab, var(--surface) 72%, transparent);
  backdrop-filter: blur(18px) saturate(160%);
  -webkit-backdrop-filter: blur(18px) saturate(160%);
  box-shadow: inset 0 1px 0 rgb(255 255 255 / .12), inset 0 0 0 1px rgb(255 255 255 / .06), 0 12px 32px rgb(0 0 0 / .45);
}
.tabbar .active { /* small jelly pill behind the active icon */ background: var(--primary); border-radius: 20px; }
/* Fallback for low-end devices or no support */
@supports not (backdrop-filter: blur(1px)) { .tabbar { background: var(--raised); } }
.low-gfx .tabbar { backdrop-filter: none; background: var(--raised); }
```

### Light-theme adaptation of the material

```css
[data-theme="light"] .jelly-badge,
[data-theme="light"] .jelly-btn { box-shadow: inset 0 2px 1px rgb(255 255 255 / .7), inset 0 -6px 12px color-mix(in oklab, var(--dp) 45%, transparent), 0 6px 14px -6px color-mix(in oklab, var(--dp) 55%, transparent); }
[data-theme="light"] .gloss-card { background: linear-gradient(160deg, #fff, var(--raised)); box-shadow: 0 1px 0 var(--line), 0 16px 32px -20px rgb(40 20 80 / .25); }
```

---

## 5. Generate as raster assets (not code)

Render these as transparent PNG/WebP at @2x and @3x. They should share one lighting setup: key light top-left, pink-violet rim light, same camera angle.

- Milestone jelly badges: 1, 10, 50, 100 posts/campaigns (pink, violet, cyan, lime rounded squares)
- Chrome and iridescent coin (payout or earnings hero), plus a stack of coins
- Rupee symbol in glossy chrome or jelly (payout success)
- Trophy and crown (leaderboard, top creator)
- Custom category icon set, about 12 (fashion, beauty, food, tech, travel, fitness, café, gaming, etc.) in jelly material
- Tilted 3D campaign card hero objects (pink/magenta chrome abstract shapes: blob, torus, star)
- Yellow ticket share card artwork (ticket stub, perforation, gloss)
- QR "victory pass" frame or holographic pass background
- Café collab objects (glossy coffee cup, pastry, map pin)
- Bio-page link-in-bio hero objects (chain link, sparkle, heart)
- Empty-state illustrations (no campaigns, no payouts yet, offline)
- Onboarding hero scene (phone plus floating jelly objects)
- Notification and streak flame, gift box, lock (pending payout)
- App icon variants (dark and light, lime and alternative brand hue)

---

## 6. Pitfalls

- **Contrast on jelly.** Highlights are near-white, so white text on top of a specular area disappears. Keep labels out of the highlight zone (lower 60% of the shape), and use dark ink on light hues and white only on deep shades. Re-check any new hue against the ratios in section 3.
- **Glow inflation.** If everything glows, nothing ranks. Budget it: one coloured glow per screen region (usually the primary CTA or hero tile). Secondary buttons get a flat tint with no outer glow. Chrome and iridescence are reserved for rewards and money moments.
- **Too many hues per screen.** Use at most 2 jelly hues per screen plus the primary. The role mapping in section 1 should decide which, not taste.
- **`backdrop-filter` on Android.** Mozilla bug reports show janky scrolling with backdrop blur on Adreno and Mali GPUs (https://bugzilla.mozilla.org/show_bug.cgi?id=1828248, https://bugzilla.mozilla.org/show_bug.cgi?id=1809738). Rules: blur only fixed chrome (tab bar, top bar, bottom sheets), never cards in a scrolling list. Keep the radius at 20px or less. Add a `.low-gfx` class (low device memory, `prefers-reduced-transparency`, or a user toggle) that swaps blur for a solid `raised` fill.
- **Animated conic or holo gradients** repaint every frame. Animate only `transform`/`opacity` where possible, pause off-screen (IntersectionObserver), and respect `prefers-reduced-motion`.
- **Large `box-shadow` blur on long lists** is costly. For repeated list rows, drop the outer coloured shadow and keep only the inset highlights.
- **Grain and banding.** Big dark gradients band on OLED. Keep the feTurbulence grain overlay at 6–10% opacity, rendered once as a static data-URI, not a live SVG filter per element.
- **Light theme is not inverted dark.** On light backgrounds the coloured glow reads as a smudge. Switch outer shadows to the deep shade at lower opacity, use white specular highlights (they are still visible on saturated fills), and use deep shades for hue text. Neon lime on white is unreadable as text (around 1.1:1), so use it only as a fill with dark ink.
- **Raster and CSS mismatch.** If rendered badges use a different light direction or saturation than CSS jelly buttons, the "one material" illusion breaks. Lock a lighting spec (top-left key, 30–40% specular, deep-hue shadow) before generating assets.
- **Cultural and brand fit.** Keep it premium-playful like CRED, not kiddie. Chunky jelly works for rewards, but money amounts and legal or payout details stay in a clean, high-contrast neutral type layer.
