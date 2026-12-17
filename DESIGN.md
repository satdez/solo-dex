# Solo Vivid: design system

The look we built for the Solo app (Dec 2026), written down so Solo Creator Kit (SCK) and Hyperlocal can wear the same
skin. **Solo is the reference implementation**: when this file and `apps/solo` disagree, Solo wins and this file is
updated.

Vivid is on with `<html data-theme="vivid" data-mode="dark|light">`. **Solo is Vivid only.** SCK and Hyperlocal still keep
their own Classic look beside it, and nothing Vivid may leak into that.

Shared tokens and base classes live in `packages/vivid/` and are synced into each app with
`npm run sync:vivid -- <app>`. App-specific Vivid pieces live in each app and follow this file.

---

## 1. Principles

1. **Quiet work, one moment.** Most of a screen is neutral greys, type and real photos. Each screen gets at most one
   *moment*: a full-bleed dark stage at the top (balance, campaign cover, payout) lit by one soft glow.
2. **Colour is information.** A hue appears only when it means something: money (lime), social (pink),
   rewards and progress (violet), local (cyan), passes, offers and gold (sun), urgency (orange). Never decoration.
3. **Subtle over loud.** Glows are faint and come from a source (the coin, the bottom edge). Lines are hairlines.
   Animation is slow, or one-off on a tap. When in doubt, remove it.
4. **Contrast first.** Text over a moment is white on dark. Coloured 3D assets never sit on white pills or white
   tiles; they sit on dark or glass. The left side of a stage (where the text lives) stays dark.
5. **Logic, not position.** Icons, colours and states come from the data (milestone type, deal type, days left), never
   from an item's index in a list. A campaign with 3 steps or 10 steps must look right.
6. **No dead UI.** Everything that looks tappable does something: opens a sheet, filters, shares, navigates, or shows a
   toast. Helpers: `toast`, `InfoSheet`, `StepList`, `shareLink`, `SettingsButton` (Solo: `components/kit.tsx`).

**Rejected, do not bring back:** candy/jelly gloss, gloss orbs, coloured glows around nodes, multi-colour rainbow
cards, 3D emoji coins, gradient text (except the two metal treatments in 4.3), outlines around icons, decorative blur,
a serif on taglines or UI text.

---

## 2. Tokens

### 2.1 Neutrals (`packages/vivid/vivid.css` §2)

| Token | Dark | Light | Use |
|---|---|---|---|
| `--v-bg` | `#0a0a0b` | `#f4f4f2` | page |
| `--v-surface` | `#151516` | `#ffffff` | cards |
| `--v-raised` | `#1f1f21` | `#efefed` | pressed, inputs |
| `--v-line` | white 7% | black 7% | hairlines |
| `--v-ink` | `#f5f5f3` | `#0c0c0d` | text |
| `--v-muted` | `#a1a1a6` | `#66666b` | secondary text (AA) |
| `--v-faint` | `#6e6e74` | `#8e8e93` | decorative only, never information |

The **stage** (moment) stays dark in light mode too, like a card in a wallet. The content sheet under it follows the
mode.

### 2.2 Hues (each has base, `-hi` pale, `-lo` deep for text on light, `-ink` text on base)

| Hue | Base | Role |
|---|---|---|
| lime | `#a8ff3e` | money, primary action, earned |
| pink | `#ff2e88` | social, creators, collabs, barter |
| violet | `#7d5cff` | rewards, progress, "next step", About tab |
| cyan | `#26e0d0` | local, open applications |
| sun / gold | `#ffcc2e` | paid collab, leaderboard, gold coin, first place |
| orange | `#ff5b1f` | urgency (≤ 3 days left) |

On light pages a hue used as text uses its `-lo` shade (`--v-on-hue`).

### 2.3 Type

- **Sans: Gilroy** for everything.
- **Display serif: Gloock** (`.v-display`), only for big money and big numbers: the balance, "Earn up to ₹10,000",
  payout totals, podium view counts. Track it out slightly (`letter-spacing: .02em`) so "₹" and the first digit don't
  touch. Never for labels, taglines or headings.
- Small labels: 12–13px, `--v-muted`. Section titles: 17–18px semibold. Campaign titles: max **2 lines**
  (`line-clamp-2`); write titles to fit one or two lines.

### 2.4 Shape

- Radii: `--v-r-s 12px`, `--v-r 22px`, `--v-r-l 28px`, `--v-r-xl 36px`.
- Cards use `corner-shape: superellipse(1.4)` where supported (`vivid/shape.css`). **Always give a plain
  `border-radius` fallback**: most phones (Safari) don't support `corner-shape`, and a big radius without the squircle
  looks like a pill. Use 20px as the fallback for short cards.
- Concentric corners: an outer edge around an inner card uses `outer = inner + gap` (sheet tab: `22 + 20`).

### 2.5 Motion (`vivid.css` §9, Solo `components/motion.tsx`)

| Token | Value | Use |
|---|---|---|
| `--v-ease-out` | `cubic-bezier(.23, 1, .32, 1)` | arrivals, feedback |
| `--v-ease-in-out` | `cubic-bezier(.77, 0, .175, 1)` | moving across the screen |
| `--v-ease-sheet` | `cubic-bezier(.32, .72, 0, 1)` | sheets |
| durations | press 120 · fast 180 · base 240 · enter 360 · sheet 420 ms | |

Rules: animate `transform`/`opacity`/`clip-path` only (no width/height per frame); respect
`prefers-reduced-motion` (everything still, no loops); loops pause when off screen; anything ambient is slow
(ripples 14s, sheen every ~4.5s, glint every ~5.5s); anything decorative on a small object (the logo coin, the
bottom-bar coin) animates **only on tap**.

---

## 3. Layout patterns

### 3.1 Stage (the moment) + sheet

The top of a primary screen is a **full-bleed stage**: no card, edge to edge, running up under the status bar.
It takes **30–40% of the first screen** at most, so the first content section is visible without scrolling.

- Background: dark film grain (`.v-aura-bleed`) + one soft glow from a source (Solo Home: from the bottom, under the
  coin, `stage-coin.css .stage-bg-glow`). The left half stays dark for text.
- Content: label (13px muted) → big number (Gloock, 44px) → one-line context (+₹4,200 this week) → one small white
  pill action with a chevron.
- Right side: a **stage asset** (the lime Solo coin with ripples, the profile ring). Ripples fade before they reach the
  text (mask from the left).
- Optional **micro menu** under the stage: tiny glass pills that switch the stage's content (Balance / Profile). The
  stage colour changes with the slide (green → violet), not just the text.
- Payout uses the same stage with **guilloche** lines (banknote waves, 0.5px at 9% white, radial mask) behind the
  number. `components/guilloche.tsx`.

The **sheet** below starts with a **sheet tab** (`components/sheet-tab.tsx`): a crisp 1px glossy hairline that rises
into a tab over the first section title, steps down `GAP = 20px` (= the side margin) and runs to the right edge, with
concentric superellipse corners. The sheet is the page colour; there is no fade between stage and sheet.

### 3.2 Header

Logo left (white wordmark, coin "o" animates only on tap), avatar right (34px). No extra chips. Sits right under the
status bar, no wasted top padding.

### 3.3 Folder tabs (`components/folder-tabs.tsx`)

Replaces segmented toggles for top-level tabs inside a screen (About / Leaderboard, Your challenges / Your collabs).

- 54px tall, slanted sides (`S = 6`), 16px top corners; a small 3D icon (30px) beside the label.
- The open tab is a solid tint of its hue mixed into the page colour, flaring (`F = 13`) into a panel of the same
  colour, so tab and content are one piece. No seam: solid colours, 2px overlap.
- The panel's top corners round **10px** (not more).
- Each tab has its own hue: About = violet, Leaderboard = gold, Challenges = violet, Collabs = pink. Never lime
  (lime belongs to the primary CTA).
- Switching: tint cross-fades, the new icon pops with a small spring.

### 3.4 Filter chips (`.fchip`, Solo `app/submissions.css`)

- Any row you swipe sideways (chips or cards) fades into its background over 64px at each end that has more to see, so it
  sits inside its section and never spills off the screen. Solo: use `components/rail.tsx`.
- 34px pills. Idle: faint glass, 1px inner hairline, muted label, icon in the chip's hue.
- Selected: **not solid**. A tint of the hue that deepens toward the bottom (inner shadow), a thin glossy rim in the
  hue, a bright top line, icon tilts −6°.
- Every chip has a relevant line icon and filters for real, with an empty state.

### 3.5 Bottom tab bar (`components/chrome.tsx` WideTabBar, `app/tabbar.css`)

- Floating glass pill, 3 tabs, icon + label. Selected tab: a soft lighter pill 5px inside the bar.
- Shrinks on scroll down (labels fade, bar narrows), expands on scroll up. **No React render on scroll**: transform
  and clip-path only, two glass halves sliding to the middle.
- Dark mode: charcoal glass `rgb(44 44 48 / .82)` with a crisp rim; idle icons 62% white.

### 3.6 Sticky bottom action bar

Glass with a straight top, rounded top corners and a glossy hairline on its top edge. One context line
(`[gold coin] ₹21k of ₹60k distributed to creators`, coin still) + progress + one primary CTA in **brand lime**
(the only lime button on the page). Status states (in review) replace the CTA with an animated status icon
(hourglass).

### 3.7 Sign-off (`components/solo-signoff.tsx`, Home only)

The end of the main feed: the logo in a thin metallic outline with a slow white sheen, 4 nested superellipse arches as
stacked layers (faint fill, soft inner shadow, glossy rim) fading in at the top and out at the bottom, a tagline in
small spaced Gilroy caps (`♥ WHERE CREATORS GET PAID`) and a very faint lime glow from the bottom screen edge. Only on
the home feed, never on detail pages.

---

## 4. Components

### 4.1 Cards
Flat surface + hairline (dark) or soft offset shadow (light). Media cards open with a photo that dissolves into its
own edge colour. Content inside cards is quiet; the hue lives on the icon or the number.

### 4.2 Campaign / detail page
- Cover photo with rounded bottom corners; on it: **days-left pill** (solid white, dark text, its *outline* is the
  timeline: a stroke for the share of time left, drawn in on load; orange when ≤ 3 days), "Earn up to" + gold coin +
  ₹ amount in Gloock 34px with a gold glint every ~5.5s.
- Brand row with "How to apply" on the same line. Share is an icon, not text.
- **Payout ladder** (`components/payout-ladder.tsx`) instead of bars or carousels: one vertical list, icon bullets on a
  line, goal left, **running total** right (no "+"), next step = flat violet circle (no glow), reached = white circle
  with a check, future = faint outline. Header: "Next payout ₹X at Y views · Z to go" and "Earned so far".
- Accordions (About, Do's, Don'ts, Cash payment, About brand): custom line icons with **no tile behind them**, each
  with its own small animation on open/close.
- **Leaderboard** (`components/leaderboard.tsx`): your standing card (heavy squircle, 20px fallback), a 3D podium
  (gold/silver/bronze rings, one vanishing point, gold #1 block, blocks rise in), then a ranked list. **Views only, no
  money.**

### 4.3 Money
- Big balance: Gloock with a **chrome metal fill** (`.metal-text`): bright top, light silver band, never a dark band
  (it must stay readable on the dark stage).
- **Payout card** (`components/payout-card.tsx`): the balance as a brushed metal card, in six layers: base, brushed texture,
  sheen, inner highlight, border, engraving. It carries only amount, name, where the money goes, and how (UPI or bank). No chip,
  number or expiry: it can't be used to pay. Silver when money can be sent, graphite until then. It leans with the phone or a
  finger (`lib/use-tilt.ts`). One metal object per screen; never use this material for ordinary cards.
- The Solo **gold coin** (`components/gold-coin.tsx`): a real 3D coin (faces + edge slices, stamped bolt). Flips in
  place, never jumps. Small coins next to text don't animate.
- UPI: the real UPI mark (`components/upi-mark.tsx`) inside "Withdraw to UPI".

### 4.4 Icons vs assets

| Use | Where |
|---|---|
| **Line icons** (lucide, 1.75–2 stroke) | nav, buttons, chips, menu pills, list rows, accordions |
| **Custom line glyphs** | where meaning matters (milestone: post-approved reel, views eye; hourglass; accordions) |
| **3D assets** (`public/icons/studio/sm/*.webp`) | only where an object helps: folder tab icons, empty states, the calendar on "New challenges drop every Monday". Small (24–30px). On dark or glass, never on white. |
| **Brand logos** | real logos only; app switching uses each app's own logo |

Don't put 3D assets on every row; don't mix 3D and line icons inside one control.

### 4.5 Sheets and toasts
Sheets: bottom, glass, `--v-ease-sheet`, grabber, title, close. Toast: small pill above the tab bar, 2.2s.

---

## 5. Applying Vivid to SCK and Hyperlocal

- **Scope, SCK:** every screen of the creator kit (dashboard, deals, payouts, store, DM automation, tools, settings,
  onboarding). **Not** the bio page / portfolio and its editor canvas: those use the creator's own portfolio theme.
- **Scope, Hyperlocal:** every flow (creator, brand/outlet, admin).
- **One theme.** Vivid replaces the old option grids (icon style, 3D objects, playful, skins) when Vivid is on. Those
  options stay in Classic only.
- Map each app's screens onto the patterns above: its main money/home screen gets the stage + sheet tab; in-screen
  toggles become folder tabs; filter rows become `.fchip`; the tab bar becomes the wide glass tab bar; detail pages
  follow 4.2; primary CTAs are the single lime button.
- Hues keep their roles across apps (Hyperlocal is "local": cyan accents for places, but money is still lime).
- Logos: Solo (lime wordmark, coin "o"), SCK (Solo Creator Kit mark), Hyperlocal (`HYPER LOCAL` wordmark,
  `HL` pin mark in `apps/hyperlocal/public/logo/`).


**SCK decisions:**
- Look menu offers Classic (Debit) and Vivid only; the other skins still resolve from saved prefs but aren't offered. Vivid hides the Classic-only knobs in Preferences.
- The bio page and editor are never themed by the Vivid layer.
- Stages (Home, Payouts, Admin) tuck under the app header; the header turns transparent and takes dark ink over the stage in both modes.
- Per-tool colour washes are retired: work cards stay neutral.

**Hyperlocal decisions (approved in review):**
- No cyan or blue accent anywhere. Accents are neutral ink; the only hues are lime (money, the one docked CTA), violet (next step), pink, gold and sun as in §2.
- Fixed-height `.hero` blocks never hold a stage: the stage grows to its content, or the CTA ends up under the sheet tab on short phones.
- App logos keep their own colours in light mode (no brightness(0) mono filter on colour marks).

## 5b. Flows and states (Solo: `components/flow.tsx`)

Every wait, problem and empty list is built from the same few pieces, so they always read the same.

| Piece | Use |
|---|---|
| `Outcome` | A whole screen saying what just happened: dark stage lit in the tone's colour, object, words; below it, what comes next and one action |
| `Timeline` | Steps on one rail: done (ink check), now (violet), later (outline) |
| `Notice` | Something on this screen needs saying: why, and the way out |
| `Empty` | An empty list: object, what will be here, how to fill it |
| `Status` | One thing's state as a dot and a word |
| `Page`, `Rows`, `Row`, `Field` | Sub-pages, grouped lists, forms |
| `ScreenSkeleton` | Loading: the same layout in grey, a slow breath, no shine |

**Tone is meaning:** good (lime) = money or done; warn (sun) = waiting; bad (red) = needs fixing; next (violet) = your turn;
muted = closed. Bad news never gets a 3D object, only a line icon on a glass disc. A disabled button stays visible and the
reason sits next to it.

### Getting around (Solo: `lib/nav.ts`)

- **Every screen has a way out:** Back, Close or the tab bar. Only the first sign-up steps and whole-app stops (offline, update) don't.
- **Back goes to the screen before**, or up a level on the first screen opened. Never out of the app. Use `goBack`, never `router.back()`.
- **A finished form is gone.** After KYC, a pitch, a draft or a payout method, use `backTo` or `swapTo`, so Back can't land on it again.
- **Back stays in reach.** `TopBar` inside a `Scroll` pins Back and the title once it scrolls away. A custom header calls `usePinnedBack`.
- Coming back to a list opens it where you left it.

## 5c. Rewards (Solo: `lib/rewards.ts`, `components/rewards.tsx`)

- **Rupees, never points.** The wallet is money the creator earned; nothing in Rewards invents a second currency.
- **Scratch cards** (`components/scratch.tsx`) hold what Solo gives; things you pay for are never hidden behind one. You earn a
  card when a challenge pays, at a views milestone, and with an app or gear order. **No card is empty**, and there is no
  "better luck next time". The prize is yours when the foil goes, with no extra tap. All sealed cards look the same.
- **Where prizes by chance aren't allowed** (Tamil Nadu), the same card lets you choose your reward. "Open it for me" is always there
  for anyone who can't scratch.
- **Pictures talk, words don't** (as CRED does it): a card or a reward shows the prize, logo or photo big; the line under it only adds
  what the picture can't ("Worth ₹349 · doesn't renew"). Never repeat in words what the picture already says.
- **Light on the phone.** The foil is painted once per size and copied; scratch progress is counted on a 20×20 grid, never by
  reading pixels back; idle animations run a few times then stop; the payout card's shadow is a gradient, not a blur, and
  the tilt ignores hand tremor so it stops drawing when the phone is still.
- **Show the saving after costs.** A coupon subtracts its own price, and says so when it isn't worth buying.
- **Withdraw stays first.** On Payout, rewards are one row under the withdraw action. They never interrupt a withdrawal.
- **What a reel needs every month leads**: editing app, licensed music, storage, design, data. Then Grow, gear, treats. A
  ring light is bought once; these are paid for again and again.
- **Help to earn more is never sold.** Boosts, early access and profile reviews turn up in scratch cards.
  Paying for a better chance at work would be unfair to whoever has the least in the wallet.
- **Plans never renew by themselves**, start when you turn them on, and can be refunded until then.
- A partner shows its real app icon (`Mark`), on the photo or at the start of its row.
- Offers are sun. The saving is lime (money). A coupon is a ticket (`.tk`) with its discount on the stub.

## 6. Shake menu (app switcher)

Shake, three-finger tap or the backtick key opens a sheet to jump between the lab apps (`packages/vivid/app-switcher.js`).
Each app row shows **that app's own logo**, not a generic icon or a platform label.

## 7. Checklist for any new screen

- [ ] One moment at most; everything else neutral.
- [ ] Every hue has a role; no lime except money and the primary CTA.
- [ ] Left side of any stage is dark; text passes AA.
- [ ] Gloock only on big numbers.
- [ ] Every tappable thing works.
- [ ] Works in dark and light; works without `corner-shape`.
- [ ] Reduced motion: still.
- [ ] Every state exists: empty, waiting, needs fixing, closed, done (Solo: add each to `lib/scenes.ts`).
- [ ] Classic untouched (SCK and Hyperlocal).
