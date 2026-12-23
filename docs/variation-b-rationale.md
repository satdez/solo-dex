# Solo · Variation B: what changed and why

**For the review on 21 Dec 2026.** A is the current design and B is the proposal. Both run in the same app with the same data and flows, so every difference you see is a design decision, not a content one.

**How to show them**
- **Laptop:** open the board (`localhost:3000` on desktop). It shows **Solo app** and **Solo · Variation B** side by side. The screen picker on the left drives both phones.
- **Phone:** shake (or three-finger tap) and pick **Design → A · current / B · proposal**. Under **B · type** you can compare Geist with Inter Tight.
- **One link:** add `?v=b` to any Solo URL.

**How to use this document:** each section gives the feedback, what B does about it, and the reason. Under **If asked** is the one line to say in the room. Some sections also say what A got right, for when someone wants to throw out something that works.

---

## 1. "It should feel like a European or US studio made it"

This impression usually comes from three things: the typeface, how many colours and effects are on screen at once, and how dense the information is. B changes all three.

| | A | B |
|---|---|---|
| UI type | Gilroy | Geist (Inter Tight as an option) |
| Numbers | Gloock, heavy serif | Instrument Serif, light editorial serif |
| Section headings | 18px | 22px, tighter tracking, more space above |
| Surfaces | gradients, tints and a tab cut per section | one dark ground; cards set apart by a hairline only |
| Buttons | jelly pills with arrows | flat white or ink pills |

- **Why the font matters most:** Gilroy is the default face of Indian consumer startups (quick commerce, fintech, D2C). It's rounded and geometric, and people have seen it in a hundred apps from here. Geist and Inter belong to the Swiss-style grotesque family that Vercel, Linear, Stripe-era products and most European studios use: neutral, slightly condensed and precise. A light serif for money is the editorial move from fashion and finance brands, the "Aesop and Arc" look.
- **If asked:** "A face like Gilroy reads as local before anyone reads a word. B uses the type family European and US studios default to, and gets out of the way of the content."

## 2. Top-right icons blend into the banner

- **B:** the bell and the avatar sit on their own 40px chips: a translucent dark fill with a hairline edge and a blur behind. The unread dot gets a ring so it separates from the chip.
- **Why:** WCAG 2.2 criterion 1.4.11 (non-text contrast) asks for at least **3:1** between an icon and what's behind it. A bare white bell on the painted, light banner fails that wherever the art is bright. A chip carries its own background, so the icon passes on any artwork, including future banners.
- **If asked:** "Icons need 3:1 contrast with their background. On artwork you can't guarantee that, so the icon brings its own background."

## 3. The banner didn't respond to a swipe

- **A:** a timed slideshow with story bars. It responded to taps on the bars but not to swipes.
- **B:** a horizontal row of cards that you swipe. The next card **peeks in from the right**, which is what tells people they can swipe. It still advances on its own every 6 seconds, but it pauses while a finger is on it and waits 10 seconds after any touch.
- **Why:** if something looks like it can be swiped, people will swipe it. When nothing happens, the app feels broken. That's Nielsen's heuristic of user control and freedom, and it matches the platform conventions people learn from iOS and Android carousels. The peek is the standard signal for "there is more this way".
- **If asked:** "Anything that moves by itself also has to move when you push it. The peeking card shows there's more before anyone tries."

## 4. White banner over a black section

- **B:** one continuous dark ground from top to bottom. The banners are contained cards with rounded corners. A light artwork (Hyperlocal) is now a light **card** sitting on the dark page, not a light **half of the screen**.
- **Why:** CRED's two-tone layout works because each tone is a whole surface with its own job. Our version split one scroll into a light half and a dark half joined by a tab, so the eye reads a seam, not a hierarchy. Cards on one ground is the pattern Apple Wallet, Revolut and Monzo use.
- **If asked about A:** "We took the two-tone idea from CRED. In our layout it read as a seam, so B keeps the idea of contrast but contains it in cards."

## 5. The tab cut (Live challenges, About / Leaderboard, Your challenges / collabs)

- **B:** every tab cut becomes a **segmented switch**, a pill that slides under the chosen option. On Home it sits on the right of the "Challenges" heading as **Live 3 · Upcoming 4**. On the challenge page and Submissions it's full width.
- **Why:**
  1. **Upcoming was invisible.** A tab cut shows one label, so a second state had nowhere to go. The switch shows both options with their counts, so people can see there's more before they tap.
  2. **One interaction pattern across the app.** The same control on Home, Challenge, Submissions, Payout history and All challenges means people learn it once.
  3. **The cut is decoration that has to be redrawn per screen.** It doesn't scale to three options, and it clashes with any banner above it.
- **If asked:** "A tab cut can only show one label. The switch shows both options with counts, so Upcoming is visible without a tap."

## 6. Upcoming challenges

- **B:** Home and All challenges both have an **Upcoming** list: the brand, what it pays, when it opens, and **Remind me** (with a toast to confirm). All challenges also takes `?show=upcoming`.
- **Why:** creators plan their week. Showing what opens on Monday gives them a reason to come back and a reason to keep a slot free. It turns a dead day ("no live challenges") into a booked one.

## 7. Payout: "everything is information, nothing feels actionable"

- **B, from the top:**
  1. **The card**, bigger.
  2. **One big Withdraw button** that states the amount.
  3. **Needs you (3):** each item that is holding money back is its own card with a strong button: *Upload an invoice to get ₹1,800*, *₹1,500 didn't reach your bank* (Try again / Change UPI), *Your invoice came back* (Upload new invoice).
  4. On the way, then scratch cards.
  5. **History**, grouped by day, with nothing to do in it.
- **Why:** order a screen by consequence, not by time. An invoice that hasn't been uploaded is money the creator doesn't have yet, so it's the most valuable tap on the page, and in A it was a thin link inside row three of the history. Separating **to do** from **done** is how banking apps handle it (Monzo's "Needs your attention", Revolut's "Action required").
- **If asked:** "Actions that unlock money go first. History is a record, so it goes last and has no buttons in it."

## 8. The payout card: bigger, more Solo, more yours

- **B card:** full width and credit-card proportions (1.586:1). The **Solo wordmark large**, your name large (M / L / XL), the amount in the editorial serif. It leans as you tilt the phone, and a soft light sweeps across it.
- **Flip:** tap the card, or "Flip for your QR", and the back shows a **real, scannable QR** for your Solo creator profile (`solo.app/@handle`).
  - **Why a QR:** creators meet brands at events, meetups and shoots. A QR on the card they already show off is a media kit in one scan. It's useful on its own and it makes the card worth showing, which is free distribution for Solo.
- **Card garage:** "Customise card" opens a full screen of its own, styled like a racing game's car garage, not a form.
  - **The stage:** the card turns slowly on a lit turntable, under a spotlight, over a floor grid, with dust in the light.
  - **The camera:** each category moves to its own angle. Paint looks at the front, Finish swings round to catch the light, and Name moves in close on your name.
  - **Three categories:** Paint (20 looks: metals, ceramics, carbon fibre, colours, patterned art cards drawn after the best metal and art cards in Europe and the US, and two painted masters), Finish (metal / gloss / matte) and Name (5 type styles: Clean, Clean XL, Editorial, Terminal, Poster). A Glow category (a lit card edge) was tried and dropped on 20 Dec: it added a glow, which is one of the patterns removed in §14.
  - **A rotary dial, not a form:** the lower half works like an old telephone dial. The inner ring holds the four categories and the outer ring holds that category's options. You turn either ring with a finger, or tap an item, so it lines up under the pointer in a fixed window. Each item ticks as it passes the window and the ring settles onto the nearest one. Turning past the last item gives a little, then springs back. Ticks around each rim turn with it, and each disc casts a shadow on the one below, so it reads as something to play with before anyone explains it. Every option carries a rarity: Common, Rare, Epic or Legendary.
  - **Picks:** each one sweeps across the card with a flash and sparks off its edge.
  - **Nothing is locked:** every paint, finish, layout and name style can be equipped straight away. Rarity labels stay, as a sense of value, not a gate.
  - **The dome in the centre is Hold to equip:** it fills from below over 0.8 seconds, then "EQUIPPED" bursts on screen and you're taken back to Payout.
  - **Why a dial:** a form says "fill this in", while a dial says "play with me". Turning it is a small physical action with feedback at every step (a tick and a buzz), which is where the satisfaction comes from. It also keeps every choice within thumb reach at the bottom of the screen.
  - **Quick switches:** Shine and Stealth (hides the amount).
- **Why:** this is the "mall" feeling. Choosing and styling something that's yours is the most loved moment in apps like Apple Card, Revolut Metal and CRED's card skins. Self-expression is also what creators trade on, so giving them a card to style fits who they are.
- **If asked about the painted looks:** "They carry on the old-masters art direction from onboarding and the banners, so the card belongs to the same world."

## 9. Scratch cards: mis-touches and the room sliding back and forth (fixed in A and B)

- **Cause:** on a sealed card you had to **tap first**, then scratch. If you started rubbing straight away (what everyone does), the room took it as a **swipe** and slid to the next card. Rubbing back slid it back. That's exactly what happened in the review.
- **Fix:**
  - A finger that lands on the sealed card in the middle **is scratching**. The first rub already tears the foil, and it never moves the room.
  - Swipes still work on the floor and on the side cards.
  - The card gives up a little sooner (45% uncovered instead of 52%), and the brush is wider (26 instead of 23).
  - The full-screen scratch also finishes cleanly if the phone cancels a touch.

## 10. The reward room was out of thumb reach (fixed in A and B)

- **Cause:** on Spend your wallet, the card sat in the top third of the screen.
- **Fix:** the room is taller, so the card sits at the middle of the screen.
- **Why:** Steven Hoober's research on how people hold phones found that about half of use is one-handed, with the thumb comfortable across the middle and lower part of the screen. The top third is where people have to stretch or change grip. The thing you rub belongs where the thumb already is.

## 11. Brand logos on campaign cards and pages (keep them)

- **Decision:** keep the logo, small, on the card and on the challenge page.
- **Why:** people recognise a mark in a fraction of the time it takes to read a name, so a logo makes scanning a list faster. On an app about money it also signals that a campaign is real. Titles are written by marketing teams and can say anything ("The Zing Thing is back"), but the logo says who is paying.
- **If asked:** "The title is copy and can say anything. The logo is who pays you. It's there for trust and for scanning speed, and it's kept small."

## 12. Motion

B adds small, fast motion everywhere. Nothing bounces, and all of it switches off for people who turn on reduced motion in their phone settings.
- Every tappable element responds to a press: it shrinks to 96% in 180ms.
- Lists rise in, staggered, the first time they scroll into view.
- Segmented switches slide their pill.
- Content swaps fade up.
- Banner cards scale as they come into focus.
- The card leans with the phone and its light sweeps across.
- The card flips in 3D.
- Toggles slide.

**Why:** motion is how the interface shows cause and effect. The design mentor's point ("it adds a live character") is the same idea. The rules come from Apple's Human Interface Guidelines and the vivid.css motion tokens: decelerate in, no bounce, under 400ms for most transitions.

## 13. Profile ("looks very bad")

- **B, from the top:**
  1. Your photo large at the top, with your handle over it in large type, a verified tick, **Share profile** and **My card**.
  2. Earned, Views and Challenges in one line.
  3. **Next milestone** with a progress bar ("100 posts · 62 to go").
  4. Milestones as enamel pins: unlocked ones in colour, locked ones show their progress as a ring.
  5. Boosts and referrals.
  6. **Past work** as a 2-column poster grid.
- **Why:** a creator's profile is a portfolio, not a settings page. Instagram, Behance and Spotify artist pages all lead with the person and the work. A visible next milestone gives people a reason to keep going. That's the goal-gradient effect: people speed up as they see themselves getting close to a goal.

## 14. No templated "AI" decoration (audit on 20 Dec, in A and B)

Removed wherever it appeared. These are the patterns that make a UI look generated rather than designed:
- **Side stripes:** a thin coloured bar down the left edge of a card (the Needs you cards on Payout B).
- **Gradient text:** the metallic balance on Home A, and the gold shimmer that swept across text on the challenge page.
- **Travelling light:** a band of light running along the pool progress bar on and on.
- **Coloured glow halos:** the blurred glow behind the open folder tab, the coloured glow on its rim, and the icon's overshoot bounce.
- **Colour washes:** the violet wash at the top of All challenges (asked for on 14 Dec; easy to bring back), the pink wash at the top of Pitch, and the blurred copy of your photo behind Profile A.
- **Aurora blobs:** coloured gradient blobs behind the balance card on Home B, and a spotlight wash behind the Payout B card.
- **Loud badges:** a pink count badge next to section headings, now a neutral count.
- **Stock "AI" icon:** the sparkles icon.

**Kept on purpose:**
- Lighting that has a source: the spotlight and floor in the garage, and the card's own shine.
- The aura moments approved earlier: onboarding, milestone unlocked, payout sent.

## 15. Campaign images

The covers are still stock photos in both A and B. The prompts for poster-quality key art, one per campaign in one shared style, are in `docs/gemini-campaign-posters.md`. They include the milestone pins too. Generate them and I'll wire them into both variations.

---

## 16. Spend first, withdraw always one tap away

**What changed in B.** The card no longer says "Ready to withdraw". On Payout, **Spend** (into Rewards) is the main button and **Withdraw** sits right beside it, the same size but quieter. A line under them gives the reason to spend: partner deals cost less when you pay from the wallet. Home's first banner reads "In your wallet" with **Open wallet**, which goes to Payout, where Spend and Withdraw sit side by side.

**Why.**
- The business wants the wallet used, not emptied. "Ready to withdraw" told the creator the money was waiting to leave.
- A real card never labels its balance, so a clean corner also looks more like a real card.
- The loudest action on Payout was "Withdraw ₹7,500". Leading with Spend changes the default without taking anything away.
- Below the minimum, Withdraw greys out but Spend still works, so a small balance always has a use.

**The card's corner now shows the creator's tier** (Rookie, Rising, Pro, Icon), with one pip per Profile milestone earned (for example PRO ◆◆◆◇). Premium cards show your tier, not instructions; it makes the card a status symbol worth levelling up, and the way up is doing more challenges, which is what we want creators to do.

**If someone pushes back ("are we hiding withdrawals?").** No. Withdraw is one tap away, clearly labelled, on the same screen. Creators earned this money, and if cashing out felt hidden the wallet would feel like a trap. We make spending more rewarding; we don't make withdrawing harder.

## 17. Lifetime earnings, shown properly (founder feedback)

**What changed in B.** "Earned on Solo ₹27,500" used to be a small grey line at the very bottom of Payout's history, where almost nobody scrolls. It's now a band right under Spend and Withdraw, with only this week's earnings beside it (least information, most value: the challenge count was cut, Profile already shows it). Profile already leads its top stats with it.

**Why.**
- Your balance goes down when you spend or withdraw; what you've earned only goes up. A number that only grows is the strongest motivator a money app has, and it makes Solo feel like real income.
- It supports spending: if the pride is in what you've earned, spending ₹2,000 no longer feels like losing progress.
- It's labelled "Earned on Solo" and set smaller than the balance on the card, in a plain panel, so it never reads as a second amount you can spend.

**One line if asked.** "Balance goes down when you spend; earnings only go up. We show the number that grows, so creators feel their progress and keep going."

## What is not done yet

- The posters and pins above need generating.
- B redesigns Home, Payout, the card studio, All challenges, the tab switches, Profile and the type. The challenge detail page, Pitch, Rewards and the flows inherit B's type and switches but keep A's layout.
- Light mode works in B but was tuned for dark first.

## The payout as a sticker (campaign cards, B)
"Earn up to ₹6,000" sits on a paper sticker that wraps round the card's right edge, as if it comes from the back, with its one free corner peeling. A plain right-aligned number reads as a price tag, information about the campaign. A sticker reads as a reward you can take: it's the one physical object on the card, so the eye lands on it first, and the peeled corner invites a tap. It stays one colour (off-white paper, black ink) with a real drop shadow, so it adds character without a glow or a gradient.
If asked "isn't that gimmicky?": it's one element per card, it carries the most important number, and it's still plain text a screen reader reads as "Earn up to ₹6,000".

## Icons: Phosphor instead of Lucide (B)
Lucide is the default icon set in countless AI-built and template apps, so it reads as generic: part of the "made by AI" feeling the founders described. B uses Phosphor, which comes in six weights of the same drawing. That lets one family do two jobs: quiet regular icons in lists and rows, and the fill weight for whatever is selected (the picked side of a switch, the active category on the card dial), so selection reads at a glance without adding colour. Linear and Swiggy both draw their own icons; Phosphor's regular weight is close to Linear's restraint, its fill weight close to Swiggy's solid icons.
It's free (MIT licence), so there's nothing to buy before shipping. The bottom bar keeps Solo's own drawn icons, which already fill when a tab is opened.

## Challenge cards, audited (B)
The A card was 212px tall (2.5 per screen), used six text sizes with everything semibold, repeated the brand in the title next to its logo (so titles got cut off), and spent a row on an "instagram reels" chip that's the same on every card.
B's card is 176px, so three fit on a screen. Two lines under the photo: the campaign's own name (15px, 600), then the one fact that changes what you'd make: "Face on camera" or "No face", or once you've joined, where your draft stands (13px, 500, quieter). The payout sticker is the only number. Two fonts (Gilroy for words, Inter Tight for money) in four sizes (19, 15, 13, 12), ranked by weight as much as size. Every card has the same height and the same rows, joined or not.
If asked "where's the format?": every challenge is an Instagram reel today; the detail page says so. A chip that never changes isn't information.
Upcoming challenges use the same card: the chip says when it opens, and a bell beside it sets the reminder.

## Pitch cards and Collab details (B)
The A pitch card carried eight things: logo, chat status, deal type, brand, rate, a description, what to make and a follower minimum, on a 164px photo with a long gradient. B's pitch card is the same 176px frame as a challenge card and keeps four: who (logo and name), what they're after (one line), what you get (the sticker: "Pays ₹8k–20k", "You get Product + ₹2k", "Open collab · Your rate", which also says the deal type), and, once you're talking, where it stands (the chip on the photo).
Everything else moved where you need it: before you pitch, on the brand page; once you're in the chat, in Collab details (tap the brand in the chat header): what you get, what they want, what to make, who can join, where it stands, and the full brief. A card helps you choose; the details help you deliver.

## No folder-tab cuts, no gradient blocks (B)
A's outcome screens (pitch sent, draft sent, post link added, KYC, onboarding results, offline/error/update) split the screen into a lit gradient stage and a content sheet that rises into it with a folder tab. B drops both: the page is one colour, the 3D object and the headline sit at the top, and the next section starts with a thin hairline over its title. Hero cards elsewhere (Refer, Boosts, a reward you've just won) are plain dark panels instead of glowing ones.
Why: the tab cut and the glow are A's signature, and two visual systems in one variation read as unfinished. A hairline is how editorial and banking apps separate sections; the object already says whether the moment is good news or a wait, so the colour wash added nothing.

## Home banner: full bleed (B, switchable)
The top ~40% of Home is one painting, edge to edge and under the status bar, that dissolves into the page instead of ending on an edge; the label, the one line (or the balance) and the button sit on the dissolve. Swipe for the next; it moves on by itself every 6 s but never under a finger. The earlier card row stays available: shake → "B · banner" → Cards.
Why: a card in a row reads as one item among many; a full-bleed opening reads as the front of a magazine and gives the remixed old masters (Solo's own art direction) room to carry the brand. The dissolve means there's no block or band between banner and content, which is what made the A/B two-tone feel split.

## Stage card on a challenge (replaces the status callout)

**Why the old box read as AI-made**
1. **The coloured hairline outline round a grey box** is the default "callout" every generated UI ships. It frames the message without saying anything.
2. **A 7px dot carried the whole state.** Yellow, red and green dots in identical boxes look the same at a glance; colour alone also fails colour-blind users.
3. **Template hierarchy:** bold sentence, grey paragraph. Nothing in it is specific to Solo or to this challenge.
4. **Policy, not a promise:** "within 36 hours" makes the creator do the maths. A time ("Gold Spot replies by Thu, 7 pm") is something they can plan around.
5. **No sense of progress:** the box never said where you are between drafting and getting paid, so every stage felt like a dead end.
6. **Two sentences where one fits,** and one of them a lecture ("Please don't post it yet").

**What B does instead**
- No outline, no dot. The stage's glow object (hourglass for review, live post for approved, wallet for paid) says which stage it is; a small coloured kicker names it.
- The title is the one thing to know, with a real time where there is one, and a "36h left" chip in the stage's colour.
- One short second line.
- A stub at the foot shows Draft, Review, Post, Paid, with the current step lifted and earlier steps ticked. Labels, not a progress bar.

**If asked "why not keep it simple?"** It is simpler to read: the time and the step answer "what now, and when?" before the creator reads a sentence.

## Sticky bar on a challenge: your stage, not the pool

- **Before you join:** "₹55.8k left · 14 days to go" above Submit content. The pool is a scarcity signal, so it says what's *left*, not what others got, and has no progress bar.
- **After you join:** the bar is your stage: glow object, a one-line "what now and when" ("Gold Spot replies by Thu, 12 am"), and the time-left chip. Stages with something to do keep their button under it; waiting stages (in review, checking your post, live, confirming views, paid) show Draft · Review · Post · Paid instead, because there is nothing to tap.
- **The pool moved into About** as one quiet line under Milestones ("₹16.2k of ₹72k paid out so far").
- **The top stage card now appears only when there is something to read** (the brand's change request, a post to fix, a missing post, a locked or ended challenge). Waiting stages are said once, in the bar.
- **One-line defence:** the most visible spot on the screen answers the creator's question ("what's happening with my draft?"), not ours.

## Colour audit: challenge page

The cover already brings the brand's colours (Gold Spot's sky blue and orange). Below it there were three more tints competing at once: violet on the About tab, its panel and the milestone dot; gold on Leaderboard; gold four times in the sticky bar. Now the tabs, panel and milestone ladder are neutral graphite, and the sticky bar keeps the one status colour, used in the label, the time chip and a softer glow, with the current step in plain white. Rule: the brand owns the cover, the status owns the sticky bar, everything between them is neutral.

## Add post link: one job

The page has one job: get a working reel link in, and have the creator confirm the three things the link can't prove. Everything else was cut.

**Audit (what was there, and why it went)**
| Element | Verdict | Reason |
|---|---|---|
| Glow icon + "48h left" chip | cut | the deadline is on the challenge page's sticky bar one tap back; here it's decoration |
| "LAST STEP · APPROVED" | cut | you only reach this page once approved; it states the obvious |
| "₹250 unlocks…" | cut | motivation belongs where the decision is made (the challenge page); here the creator has already decided |
| Draft · Review · Post · Paid strip | cut | repeats the sticky bar; progress shown twice is noise |
| "Posted from @handle" tick | cut | the link check already rejects posts from other accounts, so asking is redundant |
| Footnote about missing mentions | cut | a tick for mentions already makes the point |
| Title | kept | one line says the whole job; the how-to line was cut too, since creators already know Instagram's Share → Copy link |
| Field + Paste button | kept | the job itself; one field, one pill button, real Instagram logo |
| Three ticks | kept, now required | the only facts we can't check from the link; required so they mean something (no decorative ticks) |

**Principles:** one primary action per screen; Hick's law (fewer elements, faster decision); progressive disclosure (context lives on the challenge page, the task lives here); the Send button explains what's missing ("Paste your link first", "Tick 2 more") instead of a disabled grey bar.

**Border:** a thin 1px border in one colour, brighter at the top like light on glass, violet while waiting, green once the link is in, red if it's wrong.

## Progress stepper: read-only, so nobody tries to slide it

The Draft · Review · Post · Paid strip was pill segments in a recessed groove with a raised "current" knob: the exact look of a segmented control. In testing, the first instinct was to tap Post and Paid and slide the knob. Progress isn't something the creator can change, so it must not look interactive. It is now a stepper: small dots on a thin line, labels under them, no container. Done steps are filled with a tick, the current step is a filled dot with a soft pulse, upcoming steps are hollow. The line fills up to the current step, with a light pulse running toward it, so it still reads as moving forward.

## Scratch cards on Home: the spiral (B, switchable)
Four presentations are built with the same live cards: Room (the earlier one), Spiral, Fan and Roll. (A fifth, Deck, was cut: it hid how many cards you have.) Switch them on the board's top bar, in the shake sheet ("B · scratch cards") or at `/rewards/looks`. **Spiral is the default on Home B.** The Rewards page and Variation A keep the Room.

- **Why a spiral:** up to five cards show at once, so you can see there is more to open. In the Room you see one card and a sliver of the next.
- **Why no lit room behind it:** the gold and silver foil is the only bright thing in the section, so the eye goes straight to the card.
- **Why it goes round without end:** there is always a card on both sides, so the shape never looks half empty.
- **Swipe and scratch stay apart:** a swipe only moves the cards, and they follow the finger. A tap holds the front card still, and only then does the foil scratch. The card doesn't grow.
- **Cards never pass through each other:** two cards trading places move side by side first, and only then does one slide behind the other. Checked at 200 points through a turn: overlapping cards always keep at least 10px of depth between them.
- **The cost:** it takes about the same height on Home as the Room. If Home needs to be shorter, Fan or Roll is the one to use.
