# Gemini prompts: module icons (glass lens orbs)

Object icons for every module in SCK, Solo and Hyperlocal: DM automation, Store, Calls, Tips and the rest. That's 88 icons on six sheets.

**The look** comes from the references the user shared: lens orbs with a wand, sunglasses and a ghost inside, plus aura squircle widgets. Each icon is **a sphere of coloured glass lit from inside, with one simple frosted-white glyph floating in it.** What makes it read as glass rather than clay:

- **Light lives inside.** A hot, pale core sits off-centre and falls off into one saturated hue, then into a deep, darker rim. Two hues blend: blue into periwinkle, pink into magenta, lime into sun yellow.
- **Refraction.** Soft curved streaks of light inside, as if the orb were bending a bright scene behind it. A thin bright arc runs along one edge where light focuses. Nothing is flat-filled.
- **Edge.** A crisp, slightly darker outline from the glass thickness, and a soft specular highlight near the top.
- **Glyph.** A plain, bold symbol in frosted white, lightly tinted by the orb and glowing slightly. It's flat (not 3D), like a decal set just inside the glass. Line glyphs (the wand) and solid glyphs (the sunglasses) both work; stick to one per sheet if you can.
- **Black around everything.** No floor and no shadow. The orb is the only light.

What went wrong before: the words "3D objects", "product render", "materials" and "chunky" pulled Gemini toward clay and isometric toys. Those words are gone. The prompt now talks about photographed glass, light and refraction, and says what it must not be.

---

## How to run them

1. Use Gemini's image model, set to **1:1** at the **highest resolution**. Start a **new chat** so the clay result doesn't carry over.
2. Attach the three-orb reference (wand, sunglasses, ghost) and begin with:
   *"Match the attached image exactly in rendering: glass spheres lit from inside, internal refraction streaks, a frosted white glyph inside each, on pure black. Only the glyphs and colours change."*
3. Paste the **style block**, then one sheet's list. Send the following sheets in the **same chat** to keep them consistent.
4. Before you download, check: 16 orbs, in order, the same size, none touching, no text, and a flat black background.
   To fix one: *"Keep everything else identical. Redo only row 2, column 3 as: a pink orb with a white shopping bag glyph."*
5. Save to `apps/sck/scripts/icons/in/orb-<sheet>.png`, then from `apps/sck` run:

| Sheet | Save as | Cut with |
|---|---|---|
| A: SCK kit modules | `orb-a.png` | `node scripts/icons/cut-orbs.mjs scripts/icons/in/orb-a.png orb a` |
| B: SCK money and status | `orb-b.png` | `… orb-b.png orb b` |
| C: sck.bio page blocks | `orb-c.png` | `… orb-c.png orb c` |
| D: Solo app | `orb-solo.png` | `… orb-solo.png orb solo --out ../solo/public/icons/orb` |
| E: Hyperlocal core | `orb-local.png` | `… orb-local.png orb local --out ../hyperlocal/public/icons/orb` |
| F: Hyperlocal extras (4 × 2) | `orb-local2.png` | `… orb-local2.png orb local2 --grid 4x2 --out ../hyperlocal/public/icons/orb` |

The cutter crops each grid cell, finds the orb and applies a clean round mask, so dark glass rims are kept. It writes a review sheet to `scripts/icons/out/orb-<sheet>.png`. If an orb's dark edge gets clipped, re-run with `--tol 3`. If background specks pull the circle off-centre, use `--tol 12`.

---

## Style block (paste before every sheet)

```
A sheet of 16 glass lens icons on pure black, like the lens buttons in a camera app. Photoreal macro photography of glass, not an illustration.

EACH ICON: a perfect sphere of coloured glass, seen straight on, lit from INSIDE. The light is the subject: a hot, pale core placed off-centre (upper left or upper right), falling off into one rich saturated colour, then into a deeper, darker shade at the rim. Two neighbouring hues blend inside each orb (named in the list). Inside the glass there are soft curved streaks and swirls of light, as if the sphere were refracting a bright scene behind it, with gentle chromatic dispersion where light bends. A thin bright crescent of focused light runs along one inner edge. The rim has a crisp, slightly darker edge from the thickness of the glass, plus one soft specular highlight near the top. Slight bloom, very fine grain.

THE GLYPH: inside each sphere floats ONE simple, bold symbol in soft frosted white, slightly tinted by the orb's colour and glowing faintly, as if printed on frosted film just inside the glass. It is flat (not 3D, not extruded), centred, filling about 45% of the sphere, with rounded line ends and corners, readable at 32 pixels. Near the sphere's edge it bends slightly from refraction.

LAYOUT (strict): exactly 16 spheres in a 4 x 4 grid (4 rows, 4 columns) of equal invisible cells, in the order listed, reading row by row from left to right. All spheres are the same size, each centred in its cell and filling about 65% of the cell width. Wide black space between them, and nothing touches.

BACKGROUND (strict): flat pure black #000000 everywhere. No floor, no reflection, no shadow, no glow spilling onto the background, no vignette, no frame, no grid lines.

NOT: clay, plastic, toy, cartoon, isometric, objects or scenes, emoji faces, metallic chrome, gold, bevelled buttons, flat vector, outlines on the background. NO text, letters, numbers or logos anywhere, apart from glyph shapes named below.

COLOURS (one pair per orb, named in the list):
- blue: deep cobalt #2F6BFF into soft periwinkle #8FA8FF
- pink: hot pink #FF2E88 into magenta #D41C9C, with a warm orange glint
- lime: lime #A8FF3E into sun yellow #FFCC2E, with an olive shadow
- violet: violet #7D5CFF into deep indigo #3A1FB8
- cyan: cyan #26E0D0 into blue #2F6BFF
- orange: orange #FF5B1F into hot pink #FF2E88
- sun: sun yellow #FFCC2E into orange #FF7A1F
```

The colours follow Vivid's hue roles: lime is money, pink is social and fans, violet is rewards and Pro, cyan is local, sun is passes, orange is urgency, and blue is core app tools.

---

## Sheet A: SCK kit modules (`orb-a`)

```
The 16 orbs, in order (glyph, colour):
1 home: a house, blue
2 inbox: an inbox tray, blue
3 deals: a briefcase, violet
4 store: a shopping bag, pink
5 payouts: a wallet, lime
6 profile: a person bust (head and shoulders), blue
7 bio-page: a phone outline with three stacked lines on it, lime
8 dm-automation: a chat bubble with a small four-point sparkle, pink
9 digital-product: an open box with a sparkle above it, violet
10 paid-call: a phone handset, lime
11 priority-dm: a lightning bolt, orange
12 tips: a tea cup with two lines of steam, sun
13 analytics: three rising bars, cyan
14 media-kit: two overlapping photo frames, violet
15 calendar: a calendar page with two rings on top, orange
16 caption: a pen nib writing a short wavy line, pink
```

## Sheet B: SCK money, deals and status (`orb-b`)

```
The 16 orbs, in order (glyph, colour):
1 escrow: a padlock, violet
2 coins: two stacked coins, lime
3 cash: a banknote (a rectangle with a circle in it), lime
4 invoice: a receipt with a zigzag bottom edge, blue
5 brief: a clipboard, blue
6 contract: a document with a signature squiggle, violet
7 verified: a rosette badge with a check mark, cyan
8 review: a magnifying glass, blue
9 live: a dot with two radiating arcs on each side, orange
10 deadline: an hourglass, orange
11 dispute: a gavel, orange
12 approved: a circle with a check mark, lime
13 pro: a faceted gem, violet
14 bell: a bell, sun
15 link: two linked chain links, cyan
16 launch: a rocket, pink
```

## Sheet C: sck.bio page blocks (`orb-c`)

```
The 16 orbs, in order (glyph, colour):
1 social-links: an at-symbol shape drawn as a single curl, pink
2 insights: a gauge with its needle pointing high, cyan
3 audience: three people busts, blue
4 collabs: a handshake, violet
5 testimonials: a speech bubble with a quotation-mark shape inside, pink
6 moments: a trophy cup, sun
7 featured-work: a play triangle in a rounded square, pink
8 custom-links: two stacked rounded pill shapes, blue
9 timeline: a clock face with a curved arrow around it, blue
10 work-with-me: an envelope, lime
11 award: a medal on a ribbon, sun
12 viral: a flame, orange
13 press: a folded newspaper, blue
14 milestone: a flag on a pole, lime
15 theme: a painter's palette, violet
16 share-qr: four small squares in a square arrangement, cyan
```

## Sheet D: Solo app (`orb-solo`)

```
The 16 orbs, in order (glyph, colour):
1 challenge: a target with an arrow in its centre, orange
2 paid-collab: a coin with a small sparkle, lime
3 barter-deal: a gift box with a bow, pink
4 open-collab: a megaphone, violet
5 submission: a paper plane, blue
6 wallet: a wallet, lime
7 withdraw: an arrow pointing up and out of a tray, lime
8 boost: a lightning bolt, sun
9 refer: two people busts with a small plus, pink
10 views: an eye, cyan
11 rank: a three-step podium, sun
12 in-review: an hourglass, violet
13 post-live: a play triangle, pink
14 cash-coin: a single coin seen face-on, lime
15 invoice-upload: a document with an up arrow, blue
16 verify-ig: a shield with a check mark, cyan
```

## Sheet E: Hyperlocal core (`orb-local`)
These names match `apps/hyperlocal/scripts/cut-icons.mjs`. Cyan leads, with other hues for variety.

```
The 16 orbs, in order (glyph, colour):
1 cafe: a coffee cup with steam, sun
2 salon: open scissors, pink
3 gamezone: a game controller, violet
4 spark: a four-point sparkle, cyan
5 qr: four small squares in a square arrangement, cyan
6 gift: a gift box with a bow, pink
7 coin: a single coin seen face-on, lime
8 wallet: a wallet, lime
9 story: a circle drawn as a dashed ring, pink
10 reel: a film strip frame with a play triangle, violet
11 verified: a rosette badge with a check mark, cyan
12 trophy: a trophy cup, sun
13 megaphone: a megaphone, orange
14 hourglass: an hourglass, violet
15 success: a check mark, lime
16 fire: a flame, orange
```

## Sheet F: Hyperlocal extras (`orb-local2`, 4 × 2)
In the style block, change "16" to "8" and the layout to *"a 4 x 2 grid (2 rows, 4 columns)"*.

```
The 8 orbs, in order (glyph, colour):
1 restaurant: a plate with a fork and knife, orange
2 gym: a dumbbell, lime
3 bakery: a croissant, sun
4 scan: a square scan frame with a line across it, cyan
5 pass: a ticket with a notched edge, sun
6 pin: a map pin, cyan
7 bell: a bell, sun
8 payout: a banknote, lime
```

---

## Variant: aura squircles (style `aura`)
This is the widget look (NYC clock, impressions, heart rate): an app-icon squircle of frosted glass over an emissive colour field, with a frosted white glyph. It suits larger tiles, such as the Creator Kit home grid. Make it from the same style block, replacing the first two paragraphs with:

```
A sheet of 16 app-icon tiles on pure black. Each tile is a rounded squircle (iOS app icon shape) of thick frosted glass, seen straight on, with an emissive blurred colour field glowing behind and through it: a bright, almost white-hot bloom in one area melting into one saturated hue, then into a deep shade at the edges. The glass edge catches a thin bright rim and a soft inner shadow, like a glass widget. Very fine grain, heavy soft blur, no hard shapes in the colour field.
```

Cut these with `--shape squircle`, for example `node scripts/icons/cut-orbs.mjs scripts/icons/in/aura-a.png aura a --shape squircle`.

---

## What to watch for
- **Clay creep.** If orbs turn matte or toy-like, add *"glass, translucent, lit from inside, photographed, not rendered clay"* and regenerate.
- **Busy glyphs.** If a glyph comes back detailed or 3D, say *"simpler flat frosted-white glyph, bold, like an iOS SF Symbol"*.
- **Rainbow orbs.** Each orb blends only its named pair. If extra colours appear, restate the pair for that cell.
- **Uneven sizes.** The cutter rescales every orb to 512 px, so small differences are fine. Large ones, or orbs touching, need a regenerate.
