# solo-dex

A design lab for Solo's three mobile products. It's used to try out **Vivid**, a design direction (quiet surfaces, with colour as light on a screen's one key moment), before it's adopted across the apps and websites.

| Folder | What it is | Port |
|---|---|---|
| `apps/solo` | Front-end replica of the Solo app (rebuilt from the Dev-handoff Figma). It's mock data only, with no backend. | 3000 |
| `apps/sck` | Solo Creator Kit (sck.bio): bio page, deals and payouts. Copied from `Downloads/sck`. | 3001 |
| `apps/hyperlocal` | Hyperlocal: café and local-brand collabs. Copied from `Downloads/hyperlocal-wireframe`. | 3002 |
| `packages/vivid` | **Vivid**: the shared tokens and classes. This is the single source of truth. | n/a |
| `docs/` | Figma catalogue, Vivid research, and Gemini asset prompts. | n/a |

The originals in `Downloads/` are untouched. The two copies keep their git history.

## Run it

Each app installs and runs on its own, because SCK is on Next 16 and Hyperlocal on Next 15.

```bash
npm run dev:solo          # http://localhost:3000        desktop: the board; phone: the Solo app
npm run dev:sck           # http://localhost:3001
npm run dev:hyperlocal    # http://localhost:3002
```

On a desktop, open **http://localhost:3000** to see all three products as live phones side by side. It has switches for dark or light, brand hue and icon style. Apps that aren't running show up blank.

The left panel lists **every flow and state of the Solo app** (about 200), from sign-up to a failed payout:
- Click a state to put it on the Solo phone. Left and right arrows step through them.
- The grid icon beside a flow shows all its states at once, each one live.
- **Skip the wait** plays the other side: it approves the draft, counts the views, sends the money.

You can share a board view by its URL, for example `/?state=kyc-failed`, `/?flow=payout` or `/?mode=light&brand=pink` (`/board` works too, on any device).

On a phone, open `/flows` for the same list (or shake, then "All flows and states"). Anything you do there carries over between screens until you close the tab.

**Adding a state:** add it to `apps/solo/src/lib/scenes.ts`. It's a preset of the demo state (`src/lib/demo.ts`) plus what's already open on the screen. It then shows up on the board and in `/flows`.

You can also open each app in Vivid by URL alone:
- **Solo:** `localhost:3000/?app=1&mode=dark|light`. Solo is Vivid only; its older look was removed.
- **SCK:** `localhost:3001/kit?skin=vivid&mode=dark|light`. Today's look is `skin=debit`. Bio pages keep each creator's own portfolio theme, so Vivid doesn't apply to them.
- **Hyperlocal:** `localhost:3002/?theme=vivid&mode=dark|light&role=creator|brand&screen=home`. Add `&bare=1` to drop the desktop frame. You can also switch to Vivid from the Flows panel's "Look" row.

On a desktop, any Solo URL other than the plain one shows the app in a phone frame. On a phone, or with `?bare=1`, it's the bare app. Solo's URL params override the saved choice: `?mode=dark|light&brand=lime|pink|violet|cyan|orange|sun`, and `?s=<state>` opens a state.

## Vivid in one paragraph

Vivid v2 has two registers.
- **Work** (most of every screen): neutral greys, flat cards with a hairline, type and real photos. The primary action is a plain ink pill: white on dark, black on light. Colour appears only as information: a status dot, a progress fill, money in.
- **Moment** (one per screen at most): an **aura**, a dark field lit from inside by blurred, emissive colour with film grain, carrying white type and a white pill. Examples: the earnings card, a milestone unlocked, the onboarding screen, a payout sent. It stays dark in light mode too, like a card in a wallet.

Gloss highlights, gradient text, coloured glows, chrome coins and decorative blur are left out on purpose. Glass is used only on things that float over content (tab bar, sheets). (v1 "jelly" did all of these and was rejected.)

Each hue has a role, used for auras, dots and lit tiles:

| Hue | Role |
|---|---|
| lime | money and primary |
| pink | social |
| violet | rewards |
| cyan | local |
| sun | passes and offers |
| orange | urgency |

The brand hue is a single setting, so moving off lime is a one-line change (`data-brand`).

## How Vivid is wired

- **Source:** `packages/vivid/vivid.css`. Edit it here, then run `npm run sync:vivid`, which copies it into each app (`apps/solo/src/vivid`, `apps/sck/src/vivid`, `apps/hyperlocal/app/vivid`). Never edit those copies.
- **Turning it on:** set `<html data-theme="vivid" data-mode="dark|light" data-brand="lime">`.
- **Classes:**

  | Class | Use |
  |---|---|
  | `.v-jelly` | primary action: ink pill (a flat hue pill with a `.j-*` class, rarely) |
  | `.v-soft` | secondary action: neutral, hairline |
  | `.v-card` | flat surface |
  | `.v-hero` / `.v-aura` | the moment: dark field lit by the hue (`.v-aura-live` drifts the light, `.v-aura-soft` dims it; move it with `--aura-x/--aura-y`) |
  | `.v-tile` (+ `.v-ring`) | icon tile: neutral, or a lit aura tile with a `.j-*` hue; ring = achieved |
  | `.v-chip` | pill; selected = inverted |
  | `.v-dot` | status dot in the element's hue |
  | `.v-coin` | quiet ₹ disc |
  | `.v-glass` | tab bar or sheet |
  | `.v-track` / `.v-fill` | progress bar |
  | `.v-candy-text` | display text (solid, never gradient) |

  Give one element a hue with `.j-lime`, `.j-pink`, `.j-violet`, `.j-cyan`, `.j-sun`, `.j-orange`, `.j-brand` or `.j-spark`.
- **In each app:** the app maps its own token names to the `--v-*` tokens and applies the classes.
  - Solo does this in `src/app/globals.css` and `src/components/ui.tsx`.
  - SCK registers Vivid as a skin in `src/components/solo/skins.ts`.
  - Hyperlocal registers it as a theme.

## Assets

Light sculptures, glass objects and textures (moment backdrops, achievement objects, niche and feature icons) are generated with Gemini, on black, and composited with `mix-blend-mode: screen`. The prompts and file names are in `docs/gemini-asset-prompts.md`. Until they exist, the code aura and line icons stand in.

## Docs

- `docs/solo-figma/`: screenshots and `spec.md` of the current Solo app (flow, exact copy and tokens) from the Dev-handoff Figma.
- `docs/vivid-research.md`: references, palette rationale, material recipes and pitfalls.
- `docs/gemini-asset-prompts.md`: prompts for the 3D asset sheets.
