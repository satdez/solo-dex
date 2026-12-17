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

---

## 8. SCK tool charms (`sheet-sck-tools.png`, 4 × 3 grid, 1:1)
Used for: the SCK Home tool cards (DM automation, Digital store), the Add-ons row (Paid calls, Priority DM, Tips), and the Coming soon chips.
They match the charms on the hero keychain (`apps/sck/public/hero/sck-keychain.webp`), not the glass style above, so **don't paste the style block** for this one.
Unlike the other sheets, this is generated on flat white and cut out, because the charms are opaque enamel and chrome, not glow.
```
A 4 by 3 grid of twelve separate keychain charms, evenly spaced, each centred in its own cell, all at the same size and the same straight-on, slightly-from-above three-quarter angle. Every charm is a chunky, puffy enamel pendant set in a thick polished silver chrome bezel, like a premium metal keyring charm: glossy domed enamel fill with a soft colour gradient, crisp bright specular highlights along the chrome rim, a small polished silver jump-ring loop at the top centre. Simple bold silhouettes that read clearly at 40 pixels. Studio product lighting, softbox from the upper left, realistic chrome reflections, very high detail, photoreal 3D render. Pure flat white background #ffffff, no floor, no cast shadow on the ground, no chains, no keyring, nothing touching between cells. No text, no letters, no numbers, no logos, no watermark. In this order:
1 sck.bio page: a globe with meridian lines, lime green #a8ff3e to teal enamel;
2 DM automation: a chat bubble with three dots and a tiny spark, hot pink #ff2e88 to magenta enamel;
3 Digital store: a shopping bag with a folded top, violet #7d5cff to blue enamel;
4 Paid calls: a classic telephone handset, lime green #a8ff3e to yellow-green enamel;
5 Priority DM: a lightning bolt, red #ff3b30 to orange enamel;
6 Tips: a takeaway coffee cup with a lid and sleeve, orange #ff8a1f to amber enamel;
7 Link analytics: three rising rounded bars, cyan #26e0d0 to blue enamel;
8 Media kit: a document page with a folded corner, sky blue #2f9bff to violet enamel;
9 Content calendar: a calendar page with two rings on top, coral red #ff5b4d to pink enamel;
10 Caption writer: a fountain pen nib, magenta #ff2e88 to purple enamel;
11 Payouts: a wallet with a coin peeking out, sun yellow #ffcc2e to orange enamel;
12 Inbox: an open tray with a letter dropping in, blue #2f6bff to cyan enamel.
```
If it adds chains, text or a keyring: regenerate with "isolated single charms only, no chain". If the chrome turns gold, add "silver chrome only, no gold".
Cutting: remove the white background, export each cell as a transparent PNG (about 512 px), named in the order above:
`globe, dm, store, call, priority, tips, analytics, mediakit, calendar, caption, payouts, inbox`.

---

## 9. SCK neon add-on (`icon-assets/sck-neon/sheet-raw-2.png`, 4 × 3 grid, 4:3)
The neon glass set the SCK app uses in Vivid (`apps/sck/public/icons/neon`, cut from `icon-assets/sck-neon/sheet-raw.png`) has twelve tools.
Everything else still borrows from older sets or falls back to line icons. This sheet fills those gaps so every 3D icon in Vivid matches:

| # | File name | Where it shows today | Today's icon |
|---|---|---|---|
| 1 | `paid-collab` | Inbox › Inbox tab | Studio set (hand with coin) |
| 2 | `open-collab` | Inbox › Requests tab | Studio set (megaphone) |
| 3 | `sales` | Store › Sales tab | Studio set (cash and coin) |
| 4 | `shop-page` | Store › Shop page tab | Studio set (boost) |
| 5 | `link` | DM automation › "Send a link" template | line icon (no neon object) |
| 6 | `profile` | DM automation › "Grow followers" template; connect step "See your profile" | line icon |
| 7 | `deals` | Payouts › Active deals tile; DM automation › "Brand deal code" template; Get-the-app sheet | line icon |
| 8 | `home` | Home tab (Classic theme with Neon objects) | line icon |
| 9 | `pro` | Pro badge and card | line icon |
| 10 | `coins` | coin balances | line icon |
| 11 | `escrow` | Payouts › In escrow tile; thread event "₹X secured in escrow" | line icon |
| 12 | `launch` | go-live moments | line icon |

**Paste the style block first** (this set is glass on black, unlike sheet 8). In Gemini, also **attach `icon-assets/sck-neon/sheet-raw.png` as a reference image**, then send:
```
Match the attached reference sheet exactly: the same frosted glass lit from inside, the same soft outer glow and bloom, the same chunky rounded silhouettes, the same size of object within its cell, the same straight-on camera, on the same pure black. This is a second sheet for the same icon set.
A 4 by 3 grid of twelve separate glowing frosted glass objects, evenly spaced, each centred in its own cell on black, nothing touching between cells, in this order:
1 paid collab: two hands meeting in a handshake, lime green #a8ff3e with a teal edge;
2 open request: a megaphone pointing up and to the right, hot pink #ff2e88 with an orange edge;
3 sales: a folded banknote with one coin resting on it, cyan #26e0d0 with a blue edge;
4 shop page: a small storefront with a scalloped awning, violet #7d5cff with a blue edge;
5 link: two interlocked rounded chain links, cyan #26e0d0 with a blue edge;
6 profile: a simple person bust, a round head over rounded shoulders, violet #7d5cff with a blue edge;
7 brand deal: a briefcase with a handle, orange #ff5b1f with a pink edge;
8 home: a simple house with a pitched roof and a rounded door, lime green #a8ff3e with a teal edge;
9 pro: a faceted gemstone, hot pink #ff2e88 with a violet edge;
10 coins: a short stack of three round coins, sun yellow #ffcc2e with an orange edge;
11 escrow: a closed padlock, blue #2f6bff with a cyan edge;
12 launch: a small rocket pointing up and to the right with a soft flame, orange #ff5b1f with a sun yellow edge.
No text, no letters, no numbers, no symbols on any object.
```
If the glass comes out more transparent or more glossy than the reference, add "frosted, matte, lit from inside, same as the reference" and regenerate.
If anything carries a ₹ or $ sign, a letter or a number, regenerate with "plain shapes, no symbols".

Save the result as `icon-assets/sck-neon/sheet-raw-2.png` and tell Claude: it cuts the sheet into `apps/sck/public/icons/neon/` with the same script as the first sheet, then switches the screens listed above over to the new icons.

Already wired: the Payouts tiles (In escrow, Active deals) ask for `escrow` and `deals`, and show line icons until this sheet is cut.

---

## 10. SCK neon add-on 2 (`icon-assets/sck-neon/sheet-raw-3.png`, 4 × 3 grid, 4:3)
A sweep of the main screens (Home, Inbox and threads, Store, Payouts, DM automation, sheets) for line icons sitting in a tile or well.
Spots that an existing neon object already covers just get wired: the empty Inbox (`inbox`), "No orders" (`store`), "No payouts" and "₹X paid to you" (`payouts`), "No automations" and "Pick a chat" (`dm-automation`), and the Priority DM badge on a buyer's photo (`priority-dm`).
The Instagram connect tile keeps Instagram's own glyph. This sheet covers the rest:

| # | File name | Where it shows today | Today's line icon |
|---|---|---|---|
| 1 | `approved` | thread event "approved the draft"; Store "You're all caught up" | CheckCircle |
| 2 | `draft` | thread event "submitted draft v2"; deal upload box | FileVideo, Upload |
| 3 | `revision` | thread event "asked for changes"; Store › Refund | MessageSquareWarning |
| 4 | `post-live` | thread event "Post is live" | Link |
| 5 | `bank` | Payouts › "Paid out to" account | Landmark |
| 6 | `alerts` | Get-the-app sheet › "Instant alerts" | BellRing |
| 7 | `upload` | Get-the-app sheet › "Big video drafts upload in the background" | UploadCloud |
| 8 | `send` | DM automation › connect step "Send DMs for you" | Send |
| 9 | `smart-match` | DM automation › rule editor "Smart match" (Pro) | Sparkles |
| 10 | `followers` | DM automation › rule editor "Ask for a follow" | UserPlus |
| 11 | `email` | DM automation › "Ask for their email", connect step | AtSign |
| 12 | `verified` | claim success "….sck.bio is yours"; public page trust row | Check, BadgeCheck |

**Paste the style block first**, attach `icon-assets/sck-neon/sheet-raw.png` as the reference again, then send:
```
Match the attached reference sheet exactly: the same frosted glass lit from inside, the same soft outer glow and bloom, the same chunky rounded silhouettes, the same size of object within its cell, the same straight-on camera, on the same pure black. This is a third sheet for the same icon set.
A 4 by 3 grid of twelve separate glowing frosted glass objects, evenly spaced, each centred in its own cell on black, nothing touching between cells, in this order:
1 approved: a round disc with a thick check mark raised on it, lime green #a8ff3e with a teal edge;
2 draft: a clapperboard with its striped top slightly open, violet #7d5cff with a blue edge;
3 revision: a circular arrow looping back on itself, sun yellow #ffcc2e with an orange edge;
4 post live: a rounded square with a play triangle raised on it and a small glowing dot at its top right corner, hot pink #ff2e88 with an orange edge;
5 bank: a small classical bank building with a triangular roof and four columns, cyan #26e0d0 with a blue edge;
6 alerts: a bell with a small clapper, orange #ff5b1f with a sun yellow edge;
7 upload: a rounded cloud with an arrow rising out of it, blue #2f6bff with a cyan edge;
8 send: a paper plane, cyan #26e0d0 with a blue edge;
9 smart match: three four-pointed sparkle stars of different sizes, violet #7d5cff with a pink edge;
10 followers: two simple person busts side by side, the front one larger, hot pink #ff2e88 with a violet edge;
11 email: a closed envelope, lime green #a8ff3e with a teal edge;
12 verified: a scalloped rosette badge with a check mark raised on it, blue #2f6bff with a violet edge.
No text, no letters, no numbers, no ₹ or $ signs, no other symbols on any object.
```
The two check marks (1 and 12) are the only marks allowed. If anything else carries a letter, number or symbol, regenerate with "plain shapes, no symbols".

Save the result as `icon-assets/sck-neon/sheet-raw-3.png`. Claude cuts it into `apps/sck/public/icons/neon/`, then wires every spot in both tables. Line icons stay as the fallback whenever 3D objects are off.

## 11. Glass icons add-on (`sheet-extras.png`, 4 × 3 grid, 4:3)
Used for: more moment icons in the same look as the 2026-12-14 sheet (globe, chat, bag, phone, bolt, coffee, bars, page, calendar, pen nib, wallet, inbox tray). None of these repeat an object from sheets 2, 4 or 5. Paste the style block first, then:
```
A 4 by 3 grid of twelve separate small glowing glass objects, evenly spaced with generous black space between them, each centred in its own cell, all the same size and drawn from the same straight-on camera, in this order:
1 notifications: a rounded bell, hot pink;
2 rewards: a gift box with a soft ribbon bow, violet;
3 content: a compact camera with a round lens, cyan;
4 podcast: a microphone on a short stand, orange;
5 goal: a bullseye target of three rings, hot pink;
6 deadline: an hourglass, sun yellow;
7 private: a padlock, violet;
8 search: a magnifying glass, cyan;
9 offer: a price tag with a round hole, orange;
10 approved: a check mark inside a circle, lime;
11 earnings: a short stack of three glass coins, lime;
12 insights: a pie chart with one wedge pulled out, violet.
Each object simple enough to read at 40 pixels, one hue each with only a hint of its partner hue at the edge.
```

## 12. Shared glass set for Solo + Hyperlocal (`sheet-glass-c/d/e/f.png`, 4 × 3 grids, 4:3)
One icon family across SCK, Solo and Hyperlocal, in the look of sheets made on 2026-12-14 (A: globe, chat, bag, phone, bolt, coffee, bars, page, calendar, pen nib, wallet, inbox; B = section 11). These four sheets cover every remaining moment icon the two apps use: Solo's studio set, the Lucide icons on Solo moments, Hyperlocal's categories and its 3D/studio sets, and the brand side (outlet, standee, footfall). Pure UI chrome (arrows, chevrons, plus, copy, more, sun/moon) stays as line icons. Send in the same Gemini chat, after the style block.

Sheet C, rewards and progress:
```
Same style as before. A 4 by 3 grid of twelve separate small glowing glass objects, evenly spaced with generous black space, each centred in its own cell, same size, same straight-on camera, in this order:
1 a trophy cup, sun yellow; 2 a medal hanging from a short ribbon, orange; 3 a crown with three rounded points, violet; 4 a flame, orange;
5 a rocket with rounded fins, hot pink; 6 a four-point sparkle star, lime; 7 a five-point star with rounded tips, sun yellow; 8 a heart, hot pink;
9 a banknote with a plain round centre mark, lime; 10 a bank building with three columns and a triangular roof, cyan; 11 a credit card with a chip, violet; 12 a zig-zag arrow rising to the upper right, lime.
No numbers or currency signs on the banknote, card or medal. Each object readable at 40 pixels.
```

Sheet D, creating and submitting:
```
Same style as before. A 4 by 3 grid of twelve separate small glowing glass objects, evenly spaced with generous black space, each centred in its own cell, same size, same straight-on camera, in this order:
1 an eye, violet; 2 a play triangle inside a rounded square, hot pink; 3 a tall rounded phone-story card with a segmented progress bar along its top, orange; 4 a paper plane, cyan;
5 a cloud with an upward arrow, cyan; 6 a scalloped badge with a check mark, cyan; 7 a shield with a check mark, lime; 8 a clipboard with a check mark, lime;
9 a pencil, sun yellow; 10 a paperclip, violet; 11 an envelope, violet; 12 two linked chain rings, cyan.
The check marks are the only marks allowed. Each object readable at 40 pixels.
```

Sheet E, people, places and the outlet side:
```
Same style as before. A 4 by 3 grid of twelve separate small glowing glass objects, evenly spaced with generous black space, each centred in its own cell, same size, same straight-on camera, in this order:
1 a single person bust, violet; 2 two person busts side by side, hot pink; 3 a briefcase, orange; 4 a small storefront with a striped awning, hot pink;
5 a map pin, cyan; 6 a folded paper map, cyan; 7 a ticket stub with notched edges, sun yellow; 8 a QR code tile made of a few chunky rounded blocks, lime;
9 a scan frame of four rounded corner brackets around a small dot, lime; 10 a blank A-frame standee sign, orange; 11 a pair of footprints, violet; 12 a megaphone, hot pink.
No faces on the busts, nothing written on the sign or ticket. Each object readable at 40 pixels.
```

Sheet F, Hyperlocal categories and status:
```
Same style as before. A 4 by 3 grid of twelve separate small glowing glass objects, evenly spaced with generous black space, each centred in its own cell, same size, same straight-on camera, in this order:
1 open scissors, hot pink; 2 a game controller, violet; 3 a crossed fork and knife, orange; 4 a dumbbell, lime;
5 a croissant, sun yellow; 6 a round clock face with two hands, cyan; 7 a flag on a short pole, hot pink; 8 two curved arrows chasing each other in a loop, lime;
9 a rounded warning triangle with an exclamation mark, orange; 10 a circle with a question mark, cyan; 11 a circle with a lowercase i, violet; 12 a circle with an X, hot pink.
The exclamation mark, question mark, i and X are the only marks allowed. Each object readable at 40 pixels.
```

---

## 13. Hyperlocal neon (`icon-assets/sck-neon/sheet-raw-4.png`, 4 × 4 grid, 1:1)
> **Overlap:** sheets 11 and 12 (a shared SCK + Solo + Hyperlocal plan, written in another session today) cover most of sheets 9, 10 and 13. Sheet F has the Hyperlocal categories, E has the map pin and QR, C has the trophy and flame, and 11 has the bell, gift, camera, hourglass, padlock, coins and check. Generate one route, not both: **11 + 12 (C–F)** for one family across all three apps, or **9 + 10 + 13** for exactly the SCK and Hyperlocal gaps listed in their tables.

Hyperlocal's category filters and moment icons, in the same neon glass as the SCK set, so both apps share one 3D language.
Today Hyperlocal uses the older Studio set (`apps/hyperlocal/public/icons/3d`) and, in Vivid, line glyphs inside glass orbs.
Its coin, wallet, megaphone, verified and success icons come from SCK sheets 9 and 10 (`coins`, `payouts`, `open-collab`, `verified`, `approved`), so they aren't repeated here.
Colours follow Hyperlocal's roles: cyan local, lime money and health, pink social, violet rewards, sun passes and food, orange urgency.

| # | File name | Where it shows |
|---|---|---|
| 1 | `all` | filter: All |
| 2 | `cafe` | filter: Cafe |
| 3 | `salon` | filter: Salon |
| 4 | `gamezone` | filter: Game zone |
| 5 | `restaurant` | filter: Restaurant |
| 6 | `gym` | filter: Gym |
| 7 | `bakery` | filter: Bakery |
| 8 | `nearby` | map, distance, "near you" |
| 9 | `qr` | scan to redeem |
| 10 | `gift` | rewards |
| 11 | `trophy` | wins, leaderboards |
| 12 | `hourglass` | time left on an offer |
| 13 | `fire` | trending, streaks |
| 14 | `story` | post a story |
| 15 | `reel` | post a reel |
| 16 | `camera` | take a photo |

**Paste the style block first**, attach `icon-assets/sck-neon/sheet-raw.png` as the reference, then send:
```
Match the attached reference sheet exactly: the same frosted glass lit from inside, the same soft outer glow and bloom, the same chunky rounded silhouettes, the same straight-on camera, on the same pure black. This sheet has a 4 by 4 grid instead of 4 by 3, but each object must be the same size relative to its cell as in the reference.
A 4 by 4 grid of sixteen separate glowing frosted glass objects, evenly spaced, each centred in its own cell on black, nothing touching between cells, in this order:
1 all: one large four-pointed sparkle star with a small one beside it, cyan #26e0d0 with a blue edge;
2 cafe: a coffee cup on a saucer with a soft curl of steam, sun yellow #ffcc2e with an orange edge;
3 salon: an open pair of hair scissors, hot pink #ff2e88 with an orange edge;
4 game zone: a game controller with rounded grips, violet #7d5cff with a blue edge;
5 restaurant: a crossed fork and knife, orange #ff5b1f with a pink edge;
6 gym: a dumbbell, lime green #a8ff3e with a teal edge;
7 bakery: a croissant, sun yellow #ffcc2e with an orange edge;
8 nearby: a map pin, cyan #26e0d0 with a blue edge;
9 qr: a rounded square with a simple blocky grid pattern raised on it, like an abstract QR code, cyan #26e0d0 with a blue edge;
10 gift: a gift box with a ribbon bow, hot pink #ff2e88 with a violet edge;
11 trophy: a trophy cup with two handles, sun yellow #ffcc2e with an orange edge;
12 hourglass: an hourglass with sand mid-fall, violet #7d5cff with a blue edge;
13 fire: a single flame, orange #ff5b1f with a sun yellow edge;
14 story: a tall rounded phone-shaped card with a glowing ring around its edge, hot pink #ff2e88 with an orange edge;
15 reel: a rounded square with a play triangle raised on it, violet #7d5cff with a pink edge;
16 camera: a compact camera with a round lens, blue #2f6bff with a cyan edge.
No text, no letters, no numbers, no logos, no other symbols on any object.
```
Watch for: a real, scannable-looking QR code (ask for "abstract blocks, not a real code"), brand logos on the controller or camera, and the cafe cup looking like the SCK Tips takeaway cup (it should have a saucer, not a lid).

Save as `icon-assets/sck-neon/sheet-raw-4.png`. Claude cuts it (4 × 4 this time) into a shared neon folder for Hyperlocal and switches the filter chips and moment icons over. The older Studio set stays as the fallback.

---

## 14. SCK Home banner backdrops (`icon-assets/sck-banner/<name>-raw.png`, 4:5 portrait, 4K)
The backdrop behind the Home banner (the keychain stage). Unlike the sheets above, these are full photographic backgrounds, so **don't paste the style block**.
Made so the foreground reads: the chrome SCK logo sits top left, white copy and a white button on the left, the keychain (red, Instagram gradient, green, silver charms) on the right, and the dark "Your tools" sheet rises over the bottom.
In use: `night-drive` (default) and `vinyl`, exported to `apps/sck/public/hero/sck-banner-<name>.webp`, picked with `?banner=drive|vinyl|sky`.

Shared block (paste first):
```
A background image for the top banner of a phone app, 4:5 portrait, 4K. It is only a backdrop: no people, no objects in the foreground, no text, no letters, no logos, no watermark, no frame or border.
Composition is strict: the top-left third is almost pure black (#070708) and completely empty, with no light, texture or detail, so a colourful chrome logo placed there stands out. The whole left half stays dark and calm so white headline text reads on it. All colour, light and drama sit in the right half, centred around 75% across and 45% down. The bottom 20% fades smoothly into flat near-black #0b0b0d. Fine film grain all over, slight haze, shot on 35mm, editorial and cinematic, rich deep blacks, no banding.
```
Then one of:
- **Night drive** (in use): `Mood: looking out of a car window late at night in a big city, everything far out of focus. On the right, large soft bokeh circles of streetlight and neon: hot pink #ff2e88, warm orange #ff7a28 and a few electric violet #7d5cff, layered at different sizes and depths, with soft light streaks drifting diagonally upward to the right. Deep indigo-black #0a0a18 behind them, going to pure black on the left. Dreamy, intimate, slow R&B at 2 am. No recognisable buildings, cars or signs; only blurred light.`
- **Vinyl** (in use): `Mood: an extreme close-up of a spinning black vinyl record, filling the right half of the frame and cut off by the right edge, its fine grooves catching one sweeping rim of coloured light. The light runs along the grooves in an arc from hot magenta #ff2e88 through orange #ff7a28 to a touch of gold, with a soft glow bleeding off it into the air. The record's label is plain, with no text. The left side is pure black. Glossy, tactile, sensual, high contrast, like a luxury R&B single cover.`
- **Red room**: `Mood: a dark nightclub stage at the moment the lights hit. A single hot spotlight glow rising from the lower right: deep crimson #8a0a14 blooming into hot magenta-red #e0103c at its core, with a thin warm orange rim where the light is brightest, falling off into black. Soft volumetric haze catches the light in slow diagonal beams from the bottom right toward the top. Luxurious, seductive, after-midnight, like a premium R&B concert poster. Black everywhere else.`
- **Gold hour**: `Mood: a fashion editorial studio with a seamless backdrop lit from one side. On the right, a pool of warm light on rich mustard-gold paper #d9a21b glowing to amber #f0b429 at its hottest point, like late-afternoon sun through a window. The light falls off quickly to deep espresso brown #2a1606 and then to black toward the left and top. Velvety, warm, expensive, 90s R&B album-cover lighting. No hard shadows, no seams, no floor line.`

If light creeps into the top left, add "the top-left corner is pure black, nothing there". The Gemini sparkle is painted out when exporting.

## 15. Hyperlocal reward icons (`icon-assets/sck-neon/sheet-raw-5.png`, 4 × 3 grid, 4:3)
For the offer tab on Hyperlocal's place cards. The colour says what kind of reward it is, the object says what you get: **green = free, violet = discount, orange = something extra**. Pink (12) is the strike icon for the profile page.
The tab is white in dark mode, so these need solid, deep-coloured bodies and a tight glow. Send in the existing neon chat, so it matches the earlier sheets:
```
Make a fourth 4 by 3 sheet for the same icon set, aspect ratio 4:3. Match the previous sheet exactly: the same frosted glass lit from inside, the same chunky rounded silhouettes, the same size of object within its cell, on the same pure flat black #000000.

The camera angle is different on this sheet: do not draw the objects flat or straight-on. Show every object in a gentle three-quarter view, turned about 25 degrees so its right side is visible, seen from slightly above, and leaning about 10 degrees clockwise, as if caught mid-float. You should see real thickness on every object: a front face, a side and a little of the top. Use exactly the same turn, height and lean for all twelve, so they look like one set photographed by one camera. Flat things such as the price tag, the ticket, the clock and the warning triangle become thick slabs of glass with a visible side edge, and their symbols sit on the front face and tilt with it.

Two more changes, because these icons are shown very small (about 22 pixels) and on a white label: make every object's body solid, dense and deeply saturated right up to its edges, not pale or see-through, and keep the outer glow tight and close to the object. Use very simple, bold shapes with no thin lines or tiny details.

Colour carries meaning here, so follow it strictly. Objects 1 to 8 are all the same green: rich green #2fc24a with a lime #a8ff3e core and a teal #19d3a2 edge. Objects 9 and 10 are violet #7d5cff with a blue #2f6bff edge. Object 11 is orange #ff5b1f with a sun yellow #ffcc2e edge. Object 12 is hot pink #ff2e88 with an orange #ff6a2b edge. One hue per object, even for food: the brownie is green, not brown.

Twelve separate objects, evenly spaced, each centred in its own cell with clear black space around it, nothing touching or overlapping:
Row 1: 1 a gift box with a bow, green; 2 a tall iced coffee glass with two ice cubes and a straw, green; 3 a single macaron standing slightly open to the camera, two domed shells with a thick filling, green; 4 a bubble tea cup with a domed lid, a wide straw and a few large pearls at the bottom, green.
Row 2: 5 a thick square brownie with one bite taken out of the corner, green; 6 a rounded pump bottle with a single droplet beside it, green; 7 a chunky dumbbell, green; 8 a serving dish with a domed lid and a round knob, green.
Row 3: 9 a price tag with a hole at its corner and a bold percent sign on it, violet; 10 a coupon ticket with a notch cut into each side and a bold percent sign on it, violet; 11 a round clock with two thick hands and a small plus sign at its top right, orange; 12 a rounded warning triangle with a bold exclamation mark, hot pink.

The only symbols allowed are the percent signs on 9 and 10, the plus on 11 and the exclamation mark on 12. No other text, letters or numbers, no labels, no grid lines, no logos, no watermark.
```
Where each goes: 1 any other free offer (fallback); 2 Free cold brew; 3 Free macaron; 4 Free bubble tea; 5 Free brownie; 6 Free hair spa add-on; 7 Free 3-day pass; 8 free meal or dish (spare); 9 15% off desserts; 10 coupon or flat discount (spare); 11 30 min extra play; 12 Strikes, when there is at least one.

## 16. Solo milestone medals (`icon-assets/solo-medals/sheet-raw.png`, 4 × 2 grid, 2:1)

References: Apple Watch awards (bevelled polished rim, enamel inlay, engraved line art, raised numerals). Top row earned, bottom row the same four locked. Cut with the white-background cutter, export each at 256 px as `public/medals/<name>.webp` and `<name>-locked.webp`.

```
A product render sheet of 8 premium metal award medals, like Apple Watch activity awards, arranged in a perfectly even 4 × 2 grid on a flat pure white background (#FFFFFF), each medal centred in its cell with generous empty space around it, all the same visual size, seen straight on with a very slight top-down tilt. No shadows on the background, no reflections of the floor, no text outside the medals, no labels, no grid lines.

MATERIAL AND LIGHT (identical for all 8): solid struck metal with a thick raised rim that has a rounded bevel, polished to a mirror finish. One large soft studio light from the upper left: the top-left of every rim has a crisp bright specular highlight, the bottom-right of the rim falls into a deep warm shadow, and a thin bright line of light runs along the inner edge of the bevel. Inside the rim, a recessed face filled with smooth glossy enamel, slightly domed, with a soft highlight. All line art on the face is engraved and filled with polished metal, raised a hair above the enamel, catching the same light. Very fine brushed texture on flat metal areas. Crisp, sharp, photoreal, 4K detail.

TOP ROW, EARNED, polished yellow gold rims and line art:
1. "1st collab": a hexagon medal, coral pink enamel, two hands in a handshake engraved in gold line art, a small raised "1" below them.
2. "10 posts": a rounded square medal, deep violet enamel, a film clapperboard engraved in gold line art, raised gold numerals "10" across its lower half.
3. "50k views": a round coin medal, teal blue enamel, an eye engraved in gold line art with a glossy gold pupil, raised gold "50K" under it.
4. "100 posts": a shield medal, black enamel, a crown engraved in gold line art, raised gold numerals "100" under it.

BOTTOM ROW, LOCKED, the same four medals in the same order and the same shapes and engravings, but in cool unpolished brushed steel (satin, not mirror), with matte dark graphite enamel instead of colour, slightly dimmer highlights, so they read as not earned yet. No locks, no extra symbols.

Spell the numerals exactly: 1, 10, 50K, 100. No other text, no logos, no watermark.
```
