# Gemini prompts: campaign posters and milestone pins (Variation B)

The campaign covers in Solo today are stock photos (a phone on a desk, a backpack on a rock). Next to the Gold Spot and Coke Zero key art they look borrowed. These prompts make every campaign a poster-quality key visual in one consistent style, so a feed of challenges reads like a curated shop window.

## How to use these

1. Use Gemini (Nano Banana / Imagen 4) at the highest resolution it offers.
2. Paste the **style block** first, then one prompt.
3. Ask for **16:9**. The app crops the same image to a wide card cover (about 2.8:1) and to a 3:4 poster on Profile, so keep the hero object inside the **central square**.
4. Save each result as the file name in its heading, in `apps/solo/public/demo/posters/`. Send them over and I'll wire them in: the covers live in `apps/solo/src/lib/data.ts` and `apps/solo/src/lib/b-data.ts`.

## Rules

- **No logos, no text, no packaging lettering.** The app puts the brand's real logo on top. Generated logos come out wrong, and a fake logo next to a real one looks cheap.
- **One hero object, one light idea.** Leave space around it. No collage.
- **The bottom-left corner stays dark and quiet.** The brand logo sits there.

---

## Style block (paste before every poster prompt)

```
Editorial product key visual for a premium European ad campaign. One hero object, photographed like a high-end still life: a set built from real materials (paper, stone, fabric, water, coloured acrylic), hard directional light with one strong coloured gel and deep, clean shadows, shallow depth of field, crisp detail, subtle film grain. Bold graphic composition with plenty of negative space, hero object inside the central square of a 16:9 frame, bottom-left corner dark and empty. Colour: one dominant saturated colour field plus near-black. Mood: confident, playful, expensive, like a poster for Apple, Nike or Aesop. Absolutely no text, no letters, no numbers, no logos, no brand marks, no labels on packaging, no watermark. No people's faces unless asked. Not CGI-looking, not cartoon, not stock photo.
```

---

## Challenges

### philips-one.jpg: Philips · Ready in 60 seconds
```
A sleek matte-white men's grooming trimmer standing upright on a slab of wet black stone, a single drop of water caught mid-air beside it. Cobalt blue light raking from the left, cool white rim light from behind, the rest falling into deep navy black. Fine mist in the air catching the light.
```

### boat-airdopes.jpg: boAt · Sound of your commute / Sound on
```
A pair of glossy black wireless earbuds and their open charging case floating above a city train platform edge, motion-blurred streaks of red and orange train lights sweeping behind them at night. Hot red gel light from below, everything else black. Feels fast and loud.
```

### wildcraft-weekend.jpg: Wildcraft · Packed for the weekend
```
A rugged teal hiking backpack, fully packed, standing alone on a mossy granite boulder at blue hour, a thin line of mountain ridge far behind, a warm headlamp glow spilling from its open top pocket. Teal and deep slate palette with one warm accent. Cinematic, adventurous, quiet.
```

### wildcraft-monsoon.jpg: Wildcraft · Monsoon ready
```
A waterproof backpack shot from low, heavy monsoon rain falling in sharp backlit streaks around it, water beading on the fabric, a puddle mirror on dark asphalt below. Single cyan light from behind turning every raindrop into a line of light. Black background.
```

### hue-desk.jpg: Hue Lights · Desk glow-up / Night desk
```
A minimal creator desk at night: a closed laptop, a small monitor and a mechanical keyboard, bathed in a gradient of violet and magenta light from a light strip behind the desk, soft haze in the air. Everything else in shadow. Calm, cosy, designed.
```

### hue-mood.jpg: Hue Lights · Set the mood
```
A single smart bulb hanging from a thin black cord in an empty room, glowing with a gradient from warm amber to violet, the colour spilling across a curved plaster wall. Moody, sculptural, lots of negative space.
```

### spigen-case.jpg: Spigen · Case closed / Drop test
```
A smartphone in a rugged clear case frozen mid-fall a few centimetres above a concrete floor, small concrete dust particles suspended around it, hard pink gel light from the side, black background. Tension and toughness, high-speed photography look.
```

### bluetokai-brew.jpg: Blue Tokai · Your 8am ritual
```
A ceramic pour-over coffee dripper on a glass carafe, a thin stream of coffee falling, steam curling up into a beam of low golden morning sun through a window, terracotta and burnt orange palette, dark wooden counter. Warm, slow, artisanal.
```

### minimalist.jpg: Minimalist
```
A frosted glass dropper bottle with clear serum standing on a block of pale travertine, one perfect drop hanging from the dropper tip, soft caustic light patterns across the stone, palette of off-white, sand and a single sage green shadow. Clean, clinical, calm.
```

### coke-zero.jpg: Coca-Cola Zero (only if you want to replace the brand's own art)
```
A cold black aluminium soda can with no markings, covered in condensation droplets, standing in a pool of crushed ice, hard red light from behind creating a glowing red rim and red reflections in the ice, pure black background.
```

### spotify-wrapped.jpg: Spotify Wrapped (only if you want to replace the brand's own art)
```
A vinyl record and a pair of headphones floating in a field of bold, flat, overlapping colour shapes in acid green, hot pink and deep purple, like a cut-paper collage photographed with real shadows. Energetic, graphic, joyful.
```

---

## Milestone pins (Profile)

On Profile B the milestones are enamel pins drawn in code. These prompts are the upgrade: real enamel pins, cut out and dropped in.

**Sheet setup:** paste this before the pin prompt.
```
A sheet of four collectible hard-enamel lapel pins, photographed flat from directly above on a pure white background, evenly spaced in a 2 by 2 grid, all the same size. Each pin: a round badge with a polished gold metal rim, glossy coloured enamel fill, a raised gold metal icon in the centre, a tiny realistic highlight on the enamel. Premium, like pins from a design studio's merch drop. No text, no numbers, no letters on any pin.
```

### pins-sheet.png
```
Pin 1: amber enamel with a gold handshake icon. Pin 2: violet enamel with a gold clapperboard icon. Pin 3: teal enamel with a gold eye icon. Pin 4: hot pink enamel with a gold crown icon.
```
Cut them with `apps/sck/scripts/icons/cut-orbs.mjs` (white background), then save them as `apps/solo/public/demo/pins/collab.png`, `10.png`, `50k.png` and `100.png`.

## Card garage backdrop: a creator's room

A full-screen photo behind the card garage (`/payout/card`), like a visionOS room: the 3D card floats in front of it, just above the desk. On the phone the card sits in the upper half and the dial covers the lower half, so the top of the desk has to fall around the middle of the frame, with nothing in the centre column above it.

### garage-room.png (main)
```
Vertical 9:16 photograph, full-bleed phone wallpaper. A content creator's home studio at night, seen from a seated eye level, looking straight across the top of a wide walnut desk. The desk's back edge sits exactly at the vertical middle of the frame; its surface fills the lower middle and falls into deep shadow toward the bottom edge.

The centre of the frame is deliberately empty: a clear, dark, out-of-focus column above the middle of the desk, where a floating object will be added later. Every prop sits to the left or right of that column.

Left side of the desk: a slim closed laptop on a stand, a stack of three hardback books, a small ceramic mug. Right side: a phone on a small tripod stand, a compact desk microphone, two small vinyl action figures. Behind the desk: a dark wall with wooden shelves holding books, a camera, small collectible figures and a trailing plant. On the far left, partly cut off by the frame: a large ring light, switched on, rendered as a soft circular ring of bokeh. On the far right: a warm brass floor lamp, its shade glowing.

Lighting: low-key and cinematic. Warm practical light from the lamp and the ring light only, about 2700K, with deep soft shadows. The upper third of the frame is the darkest part: a dim ceiling and wall, almost black at the very top. No coloured LED strips, no RGB gamer lighting, no neon.

Lens: 35mm at f/1.4. Very shallow depth of field: the desk surface is softly in focus near the middle, and the shelves and wall melt into large creamy bokeh. Subtle film grain, slightly desaturated, natural colour.

Photorealistic, like a high-end interior photograph. No people, no hands, no text, no logos, no brand marks, no readable screens, no watermark.
```

### Variants (same prompt, swap the lighting paragraph)
- **Golden hour:** "Late-evening sun from a window on the right throws long warm bars of light across the back wall. The upper third is still dim."
- **Blue hour:** "A cool blue dusk outside a window on the right, warm lamp light inside. Cool and warm meet softly on the back wall."

### If the first result isn't right
- **The card has nowhere to sit:** add "Leave a wide empty area in the centre, two thirds of the frame's width."
- **Too busy:** "Fewer props: just a laptop, a phone stand and books on the desk; the shelves almost black."
- **Too bright for the white UI:** "Overall exposure two stops darker; the top 25% of the frame nearly black."
- **Looks like a 3D render:** "Shot on a full-frame camera, real photograph, imperfect natural light."

Save it as `apps/solo/public/garage-room.webp`. It gets a dark fade at the top under the title and at the bottom under the dial, so the UI stays legible.

## Home banner B: the wallet (hands passing the Solo card)

Attach the reference image (two hands, coins, sky, canvas texture) together with this prompt.

```
Use the attached image as the style reference: the same painted-photo look, soft pastel sky with drifting clouds, warm natural skin, and the same visible canvas / linen texture over the whole picture. Keep that art style exactly; change only the subject.

Portrait 4:5 image. Two human hands reach towards each other across a pale blue cloudy sky, like the reference: one hand comes in from the upper right, one from the lower left. Between the fingertips, floating and slightly tilted as if being passed from one hand to the other, is a single payment card.

The card: a premium matte black metal credit card with softly rounded corners and a thin bright bevel where its edge catches the light. The only thing printed on it is the word "solo" in clean white lowercase letters in the top-left corner. No numbers, no name, no chip, no network logo, no other text or marks at all.

Around the card, five or six gold coins float at different distances and angles, some sharp, some slightly soft as if further away. Each coin is polished gold with a raised rim and a simple lightning bolt embossed in the centre, the same kind of coin as in the reference.

Composition: the card sits just above the centre of the frame and slightly right. Keep the top 15% as open sky (a header will sit there). Keep the lower-left third calm, just the forearm and soft sky, because text will be placed over it and the bottom of the image will fade to near-black. Nothing important at the very edges.

Light: soft daylight from the upper left, gentle shadows on the hands, a warm glint on the coins and on the card's edge. Colours: pastel sky blue, warm skin, gold, one deep black card.

No text anywhere except "solo" on the card. No watermark, no logo other than "solo", no extra hands or fingers, no jewellery.
```

If it comes back off:
- **Card has extra details** (numbers, chip, Visa marks): "The card is completely plain black except the word solo. Remove every number, chip, logo and line."
- **"solo" misspelt or in the wrong font:** leave the card fully blank ("no text anywhere") and I'll place the real Solo wordmark on it in code.
- **Too busy for the text:** "Fewer coins, four at most, all in the upper half; the bottom third is only sky and forearm."
- **Texture too strong at phone size:** "Canvas texture lighter, about half as visible as the reference."

## Collab banners: Philips, District, Skechers, Thums Up, Plum

Shared rules for all five (paste at the end of each prompt):
"Landscape 16:9, poster-quality commercial product photograph, shot on a full-frame camera with a 50mm lens, shallow depth of field, real light, fine film grain. The hero sits in the centre band of the frame; the top quarter and bottom quarter are calm and darker, because the image is cropped into a short wide card and the bottom fades to near-black under text. No text, no captions, no watermark, no people's faces."

1. Philips — OneBlade trimmer
"A Philips OneBlade trimmer in its signature lime green and charcoal, standing upright on a wet slab of dark slate in a moody bathroom at dawn, droplets beading on its body, one clean side light from a frosted window, soft steam drifting behind, a folded charcoal towel blurred in the background. The lime blade guard glows where the light catches it."

2. District — tickets and dining
"A night out seen from a cinema-and-dinner table: two printed cinema tickets and a smartphone lying on a dark marble restaurant table, warm amber candle light, two coupe glasses and small plates softly out of focus, city lights from a window behind melting into large violet and amber bokeh. The phone screen is dark and reflective, showing nothing."

3. Skechers — sneakers
"A single pair of white and grey knit running sneakers mid-step on a sunlit city pavement at golden hour, one shoe lifted, long warm shadows, fine dust catching the light, a blurred street with trees behind. Low camera angle at shoe level, the sole's cushioning visible."

4. Thums Up — Toofani Biryani Hunt 2
"A chilled glass bottle of dark cola with condensation running down it, standing beside a steaming copper handi of Hyderabadi dum biryani, saffron rice and a leg piece on top, fried onions and mint, on a rustic wooden street-food counter at night, warm bulb light, smoke curling up, a busy food street glowing in deep red and amber bokeh behind. Keep the bottle's label turned away so no branding shows."

5. Plum — skincare
"Three minimal skincare bottles and a jar in soft plum and lavender glass, arranged on a pale stone ledge with a sprig of fresh plum blossom, a single drop of serum on the stone, morning light through a sheer curtain, soft violet shadows, clean and calm. Labels turned away so no text shows."

Drop the results in Downloads as philips, district, skechers, thumsup and plum (any Gemini file name is fine, just say which is which) and they get wired in as the collab covers.

## Four brand campaigns: Myntra, Zomato, Netflix, Ferrero Rocher

Covers for the four challenge cards that replaced boAt, Blue Tokai, Hue and Spigen. Every card is 16:9; the brand logo
sits top-left, the days-left chip top-right, and the title plus the payout sticker over the bottom third, which fades
to the card colour. So: subject in the upper two thirds, centre or right of centre; top corners and bottom third calm.

Shared lines (paste at the end of each prompt):
"Landscape 16:9. Shot as a real advertising photograph, not a render: full-frame camera, natural lens falloff, fine film
grain, true-to-life colour, no HDR, no plastic CGI look. Keep the top-left and top-right corners and the bottom third of
the frame simple and dark-ish, with nothing important there. No text, no letters, no logos, no watermark anywhere in the
image. No people's faces."

1. Myntra: fit check
"Editorial fashion still life. A single outfit laid out mid-styling on a warm concrete floor: oversized cream knit, wide
charcoal trousers, chunky white sneakers, a tan leather tote and gold hoops, arranged with deliberate casual spacing.
Overhead flat-lay shot at exactly 90 degrees on a 35mm lens at f/4, everything sharp. Hard afternoon sun from the upper
right through a window, throwing long crisp diagonal shadows of the window frame across the clothes. A soft magenta-to-
orange reflection bounces in from the left edge, like light off a coloured wall. Fabric texture visible: knit loops,
canvas weave, leather grain."

2. Zomato: the first bite
"Food advertising close-up. A just-opened delivery box with a cheese-pull from a slice of wood-fired pizza being lifted
out, strings of mozzarella stretching, steam rising, a small paper cup of chilli flakes beside it, on a dark walnut
coffee table at night. Shot at a 25-degree low angle on a 100mm macro lens at f/2.8: the lifted slice tack sharp, the
box edge falling into creamy bokeh. One warm tungsten key light from the back left as a rim on the cheese and steam,
a faint deep-red practical glow from the right. Grease sheen and blistered crust visible. The hand lifting the slice
is cropped at the wrist, no face."

3. Netflix: watch this with me
"Cinematic interior still. A deep velvet sofa in a dark living room at night, a crumpled throw blanket, a ceramic bowl
of popcorn and two glasses on a low table, seen from behind the sofa at shoulder height on a 50mm lens at f/1.8. The
only light is the glow of a large unseen TV screen ahead, washing the room in a cool cyan-white with a deep crimson
edge light spilling from the right, the colours of a film playing. Popcorn kernels and the blanket's weave catch the
light; the background wall falls to near black. Atmospheric, quiet, like a frame from a film. Nothing visible on the
screen itself."

4. Ferrero Rocher: the golden gift
"Luxury product photograph. A pyramid of round chocolates in crinkled gold foil, each in a small brown paper cup, on a
slab of polished black marble, one chocolate in front half-unwrapped so the foil fans open to show the hazelnut-studded
shell. Shot at a 15-degree near-eye-level angle on a 90mm lens at f/4, focus on the front chocolate. A soft overhead
strip light for the foil highlights, a warm amber backlight creating golden glints along every crinkle, and dark warm
bokeh of out-of-focus string lights behind. Rich gold, chocolate brown and black only."

Fixes if a result misses: "remove all text and logos from the packaging" (Gemini likes to write the brand name);
"move the subject higher, leave the bottom third empty"; "more grain, less smooth, shot on film".
