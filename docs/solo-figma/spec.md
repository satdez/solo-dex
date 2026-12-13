# Solo app — screen catalogue (from Figma "Solo App - Dev handoff")

Figma file key: `1wP81XQk2IngSFBzji8YXZ`. Every frame is a 393 px wide iPhone canvas (14/15 Pro), and the screenshots are 1x.
Sources: page **Flow-app** (`4001:20653`), newest cluster at x≈9.4k–17k (ids `4020:6843+`). A copy at x≈-51k is labelled "Old coin", and a third copy sits at x≈-0.9k. Payouts come from **Payouts › "Payouts - Updated"** (`4892:2343`), profile and settings from **Profile & settings** (`34:14118`), and DM and collabs from **Solo app DM** (`4775:312`).
**Onboarding 2.0** (`7143:3683`) is a newer, mostly *light* (off-white) redesign that has not been rebuilt here. See "Not captured" at the end.

---

## 1. Global tokens

### Colours (hex values from get_design_context)
| Token | Hex | Use |
|---|---|---|
| bg | `#131313` | Screen background and card fill (not pure black) |
| text / fg | `#FBFBFB` (also `#FFFFFF`) | Primary text, active segmented-tab pill |
| lime / accent | `#96FF43` | Primary CTA, active tab-bar pill, max-payout badge, progress fill, highlighted words ("pay.", "profile", "1.5x", "review!") |
| lime disabled | about `#96FF43` at 40% on dark (renders about `#3F6B1F`) | Disabled CTA (e.g. "Continue →" before input) |
| pink / boost | `#FF006B` | Boost payout tag on cards, "earn extra cash" chip, cash-boost banners, leaderboard #1 podium and row |
| coin gold gradient | `#FFEE9C` → `#EDC500` | Coin amounts on milestone cards |
| on-lime text | `#131313` / `#191919` / `#000` | Text on lime buttons |
| muted text | `#FBFBFB` at 30% (`#fbfbfb4d`), 50% (`#ffffff80`), 70% (`#fbfbfbb3`) | Sub-labels, dates, struck-through old price |
| borders | `#FBFBFB` at 15–33% (`#fbfbfb26`, `#fbfbfb33`, `#fbfbfb4d`), usually 0.5 px | Card outlines, chips, nav bar |
| dashed border | `#ffffff40`, 1 px dashed | Transaction rows, hashtag/mention boxes, status CTA boxes |
| error | red (about `#FF3B30`) | "Delete account", KYC warning icon, failed transaction |
| warning yellow | about `#F5D90A` | Dashed "Content in-review" CTA border and text |

### Typography
- Font: **Gilroy** (SemiBold is the workhorse; Bold for headings and amounts; Medium for meta). Use Gilroy with an Inter fallback in web.
- One serif-italic style (Instrument Serif-like) appears only in the Onboarding 2.0 light redesign.
- Letter-spacing is tight everywhere: about -2% (e.g. 16px → -0.32px, 12px → -0.48px, 20px → -0.8px).
- Scale seen:
  - 40 Bold: balance "₹7,500"
  - 32–36 Bold: onboarding hero "We'll pay."
  - 24–28 Bold: screen hero
  - 20 Bold: card titles, payout amounts
  - 18 Bold: price on tag
  - 16 SemiBold: section titles ("Live challenges", "Milestones"), lh 18
  - 14 SemiBold: nav, list titles, header title (14 Bold)
  - 12 SemiBold: chips, pills
  - 10 SemiBold/Medium: meta and dates
  - 6–8: micro-badges ("Your max payout")

### Radii and spacing
- Screen side padding 20 px; content width 353 px.
- Challenge card radius 10. Hero image card radius 8. Milestone card radius 10 (96×144).
- Chips and pills radius 56 / full. Segmented control radius 50 (inner pill 40). Primary CTA radius 8 (h about 56, py 18). Payout withdraw block radius 10–12.
- Bottom CTA sheet: rounded top 24–26, `#131313`, 0.5 px border at 30%, h 179, with backdrop blur.

### Status bar and header pattern
- 44 px status bar ("9:41"), then a header row at top 64:
  - Pattern A (sub-pages): back arrow (30 px circle icon) left, centred title (14 Bold, e.g. "Payout", "Submit draft", "Add post link", "Settings", "Profile"), optional right icon (settings gear 28 px, "Ask us anything" pill, "Skip →" pill).
  - Pattern B (home): 56 px avatar ring top-left (opens Profile), plus optional chips "How solo works ⓘ" (dark outline) and "⚡ earn extra cash" (pink fill); later variant puts the avatar on the right.
- Home indicator bar: 134×5, `#FBFBFB`, 15 px from bottom.

### Tab bar (bottom nav)
- Floating pill: 349×60, radius 50, 0.5 px `#fbfbfb4d` border, `bg #00000014` + backdrop-blur 5, bottom 50 px. A gradient fade (`#131313` → transparent, 146 px high) sits behind it.
- Items (gap 14): **Home** (grid icon) · **Submissions** (arrow-box icon) · **payout** (lowercase in design). The active item is a lime `#96FF43` pill (119 wide, py 16, radius 40) with black 14 SemiBold text; inactive items are white text.
- Later DM-era variant (02c, 08a, 08c): **Home · Pitch (stacked brand-logo avatars) · Submissions**. There payout moves into the Profile/Wallet area.

### Recurring components
- **Challenge card** (353×226, r10, 0.5 px border at 20%):
  - Top: 124 px image with a top dark gradient, and a blurred "⏱ 11 days left" pill top-right.
  - Body: title 16 SemiBold, then platform chips ("instagram reels", "face"; 10px lowercase, radius 56, 0.5 px border).
  - Right edge: payout tag. The pink `#FF006B` tag (106×60, rounded left 8) has a lime micro-badge "Your max payout", a struck "₹10,000" and a bold "₹15,000" with a green up-arrow (boosted). On non-boost cards the tag is lime.
- **Segmented tabs**: "About this collab" | "Leaderboard" (353×54 outer, white active pill).
- **Milestone card**: 96×144 r10. A white header strip shows the threshold ("Post approval", "500 views", "1k views"…) over a sunburst background with a coin and a gold amount. The achieved card turns lime.
- **Milestone ruler**: 500 · 1k · 5k · 100k · 200k, with a lime fill and a bolt knob at the current views.
- **Primary CTA**: full-width lime, black text, trailing "→".
- **Status CTA** (replaces the primary CTA): dashed box, e.g. yellow "Content in-review", green "✓ Post is live", grey "✓ Challenge ended".
- **Bottom sticky sheet** on campaign detail: "🪙30k of 1L distributed to creators", a progress bar (lime), then the CTA.

---

## 2. End-to-end flow

```
Login (phone) ─► OTP ─► IG handle ─► Confirm IG account (sheet) ─► Verify: paste emojis in bio
   ─► Invite/referral code (Skip) ─► [Notification permission] ─► HOME
HOME (tab: Home)
   ├─ avatar ─► PROFILE ─► gear ─► SETTINGS (Logout / Delete account)
   ├─ "Complete your profile" card / "Calculate earning potential →"
   ├─ "earn extra cash" / boost card ─► boost explainer
   └─ challenge card ─► CAMPAIGN DETAIL (About this collab | Leaderboard)
         ├─ "How to apply for this challenge" ─► video modal
         └─ "Submit content" ─► gallery permission ─► select video ─► SUBMIT DRAFT (caption) ─► "Submit content →"
               ─► detail shows "Content in-review" (36h SLA)
               ─► [approved] ─► "Add post link" ─► paste IG URL ─► "Submit post link →" ─► LINK SUBMITTED ("Back to challenge →")
               ─► Post pending approval (4h) ─► POST LIVE (views tracked, milestones fill)
               ─► Don't delete the post! / Validating your views! ─► EARNINGS CREDITED / Challenge ended
               (rejection branches: "Re-submit content", "Re-submit post")
   tab: Submissions ─► list of your campaigns / collabs (DM inbox in collab variant) ─► DM THREAD
   tab: payout ─► PAYOUT (balance, withdraw, transaction history; KYC-required state) ─► withdraw sheet
   (collab variant) tab: Pitch ─► PITCH TO BRANDS ─► "Start a pitch" ─► DM thread
```

---

## 3. Screens

### 01a-onboarding-login.png — `4003:22961` "Enter Mobile number 10" (Flow-app)
- **Layout:**
  - Header: "solo." wordmark (white, bold) top-left; "⇄ hindi" underlined language toggle top-right.
  - Large empty space (dark).
  - Hero, bottom-aligned: "You slay." (≈20 SemiBold) / "We'll **pay.**" (≈36 Bold, "pay." lime).
  - Phone input row: bordered box r8, with country picker "(IN) +91 ▾" | divider | placeholder "Enter mobile number".
  - Checkbox (lime filled ✓): "I agree to receive communication on WhatsApp from Solo."
  - CTA "Continue →". Disabled (dim olive) when empty; bright lime when filled (variant `4003:22812` shows "8610080017").
- **Navigation:** Continue leads to OTP.

### 01b-onboarding-otp.png — `4003:23435` "Otp_entered"
- **Layout:**
  - Back arrow.
  - Hero illustration: pink card "Current views: 1,36,316", "Milestones", "5k views", "3,550", "250k views", "10,000", with floating bolt coins.
  - "Enter OTP" (≈24 Bold), then "enter the otp sent to +91-8610080017".
  - 4 square OTP boxes (r8, bordered), filled "2 2 2 2".
  - "Didn't receive OTP?" (muted) with underlined "Resend OTP" on the right.
  - CTA "Verify →".
- **States:** `Otp` (empty), `Otp_Incorrect` (`4003:23761`, red error).

### 01c-onboarding-ig-handle.png — `4003:24417` "IG 4"
- **Layout:** back arrow; "What's your @ instagram [ig glyph]" (≈28 Bold); input with "@" prefix and placeholder "Enter your username"; CTA "Find me →" at the bottom (disabled olive until typed).

### 01d-onboarding-ig-confirm.png — `4003:24481` "IG 6"
- **Layout:**
  - Dimmed IG screen behind.
  - Bottom sheet (r top, grabber) titled "Confirm your account.".
  - Profile card: avatar with IG badge, "that_sounded_good", "7 posts · 249 followers · 351 following".
  - Buttons: lime "Yes"; outlined "No, that's not".

### 01e-onboarding-ig-verify.png — `4003:24599` "Verify account 4"
- **Layout:**
  - Back arrow.
  - Top-right pill: "⚡ It takes only 30 seconds".
  - Lime-yellow "✓ Verify your instagram account".
  - Hero: "Paste the emojis in your instagram bio." (≈28 Bold).
  - Emoji box: "💰🚀✅🥑👀⚡", with a "Copy" button.
  - Divider, then 3 icon bullets:
    - "Solo only allows verified creators to join and earn cash in challenges."
    - "To verify your account, copy and paste emojis above in your instagram bio."
    - "Once done, come back to the app and click verify account!"
  - Lime CTA (shown in loading-spinner state).
- **States:** `Verify account 3/8`, `Verification_Error` (`4003:24665`).

### 01f-onboarding-invite-code.png — `4003:24715` "Invite code 01"
- **Layout:**
  - Back arrow; "Skip →" pill top-right.
  - Faint green glow and starfield.
  - "Did someone invite you to **Solo?**" ("Solo?" lime), then "Enter your referral code below".
  - Input placeholder "XYZMNOTR".
  - CTA "Let's go →" (disabled olive).
- **Variants:** 02–04 (filled, valid, invalid). Next: `Notification (If not turned on)` `4003:22739`, then Home.

### 02a-home.png — `4222:312` "Home 8" (newest home; uses ₹)
- **Layout:**
  1. Avatar 56 px (ring) top-left (opens Profile).
  2. Horizontal carousel (top 144, card 353×144 r8, 10 gap) and page dots (active 17×6 pill, inactive 6 px dot):
     - Lime card "Complete your **profile**" (20 Bold, "profile" lime on a dark-ring art) / "and participate in challenges" / underlined "Calculate earning potential →". *(The rendered card is dark with lime art on the left; the bg token is lime with dark overlays.)*
     - Pink `#FF006B` card "Increase earning by **1.5x** using cash boosts" / "Learn how boost work →".
  3. "Live challenges" (16 SemiBold), then a challenge card: "The legend of Hanuman-S4", chips "instagram reels" "face", "11 days left", pink tag "Your max payout ~~₹10,000~~ ₹15,000".
  4. "pitch to brands", then a challenge card (same content).
  5. Floating tab bar: **Home** (active lime) · Submissions · payout.

### 02b-home-approved-boost.png — `4003:25627` "Home 4" (after approval; older coin icons)
- **Layout:**
  - Header chips: "How solo works ⓘ" (dark) and "⚡ earn extra cash" (pink).
  - Avatar top-right.
  - Boost card: "⚡ active", "Increase earnings by **1.5x**", "Learn how boost work →", with a pink right panel "attempt challenge within" and a countdown "47 : 32" (hrs / min).
  - "Live challenges" list:
    - "The legend of Hanuman-S4"
    - "Yippee Noodles - by ITC"
    - "Barbie - on Jiocinema"
    - each card: "11 days left", tag ~~10,000~~ 🪙15,000.
  - Tab bar: Home · Submissions · payout.
- **Other home states:** `Home 3` (first login: "Complete your profile" card), cards "Application review card", "Account Blocked", "Live challenges_empty state" (`4003:26536`), "Submissions_empty state" (`4003:26771`).

### 02c-home-collabs-variant.png — `5621:1542` "Home" (Solo app DM page; later IA with Pitch tab)
- **Layout:**
  1. Header: avatar left; icon button (edit/inbox) and a pink "Brand collabs" pill with a paper-plane badge "2".
  2. "⚡ Overview" card: "Total campaigns 18", "Lifetime earnings 25,500", lime "Explore more campaigns ↗".
  3. "Your challenges" carousel. The card shows the Barbie image, a lime "● active" pill, a pink strip "⚡ 1.5x cash boost", "Barbie - on jiocinema", "Views 100k", "Leaderboard 23/100", and a white box "Your earnings ₹5,500".
  4. "Your pitches" grid of 2:
    - DREAM11 logo circle, "⚡ Paid collab", "Hotstar collab"
    - Perfora logo, "Barter deal", "Perfora collab"
    - each has a lime "View Dm's ↗" with a red count badge "12".
  5. Tab bar: **Home** · Pitch (stacked logos) · Submissions.

### 03a-campaign-detail.png — `4020:11629` "If boost is available" (inside challenge, pre-submit)
- **Layout:**
  1. Hero image (Yippee noodles, about 260 h, r bottom) with a back circle, "⏱ 11 days left", a "↗ Share" pill, and bottom-left "▶ How to apply for this challenge".
  2. Chips "instagram reels" "face"; title "Yippee Noodles - by ITC group" (≈20 SemiBold); right: lime tab 140×70 (rounded left 12) "Your max payout 🪙10,000".
  3. Segmented "About this collab" (active white) | "Leaderboard".
  4. "Milestones 00/05".
     - Ruler 500/1k/5k/100k/200k.
     - Horizontal milestone cards: "Post approval 🪙250", "500 views 🪙750", "1k views 🪙1,500", …(3,750, 5,000).
     - "ⓘ Views will get updated every 4 hours / Last updated 2 hours ago" with page dots.
  5. "Sample video": 9:16 player (r10) with a play button, scrubber, volume/settings icons, and carousel dots.
  6. "Mandatory hashtags": dashed box "#yippee #ITC #yippeechallenge #solo #creatorsolo #ITC".
  7. "Mandatory mentions": dashed box "@solo @ITC @yippeenoodles" with a "Copy" button.
  8. "Download assets": row "Download logo ⤓".
  9. Accordions (chevron circle):
     - "👀 About this challenge" (open): bullets "To create exciting instaworthy reels while making or eating yippee noodles", "Ex: Create your yippee noodle recipe or show the best times to enjoy yippee, such as on a rainy evening or during midnight numchies"
     - "✅ Do's"
     - "🚫 Don't"
     - "💰 Cash payment process"
     - "⚡ About brand"
  10. Sticky bottom sheet: "🪙30k of 1L distributed to creators", lime progress, CTA **"Submit content"** (lime 353 w, r8, py18).
- **Exact values:**
  - bg `#131313`; text `#FBFBFB`
  - milestone card border `#fbfbfb26`; segmented outer `#13131314` with a `#fbfbfb4d` 0.5 px border, r50
  - Gilroy SemiBold for most text, Bold for amounts
  - coin amounts use a gradient `#FFEE9C`→`#EDC500`
- **Variants:**
  - `Account approval Pending` (`4020:6876`)
  - `Re-submit content` (`4020:9373`)
  - `Challenge ended 1-3`
  - In the newest cluster the amounts still use coin glyphs; the Home 8 and Payout redesign uses ₹. Treat the currency as ₹ in the rebuild.

### 03b-how-to-apply.png — `4020:12048` "How to apply for this challenge"
- Modal over the blurred detail: a dark video player card (r16) with a "✕" close circle, centre play, scrubber, and volume/settings icons.

### 04a-submit-content.png — `4020:12916` "Submit content" (header "Submit draft")
- **Layout:**
  - Back arrow; title "Submit draft".
  - Selected video thumbnail (≈160×250 r10) with a play icon.
  - Multiline textarea placeholder "Type the post caption you plan to use here...".
  - Divider, then 2 info rows:
    - ⏳ "Once the draft is submitted, the Solo team will approve it within 36 hours."
    - ☁︎ "Once approved, post in on your verified instagram account and share the post link on the app."
  - CTA "Submit content →".
- **Before this:** `Gallery access` (`4020:12415`), `Gallery access (If rejected)`, `Select video` (`4020:12852`).

### 04b-content-in-review.png — `4020:7298` "Content in-review"
- Same as 03a, but the "Mandatory hashtags" block becomes **"Caption to be used"**: "Mai hu MS Dhoni, khaata hu yippie. Thanks :)" with hashtags and a "Copy" button.
- The CTA is replaced by a dashed **yellow "Content in-review"** box.

### 04c-post-link-pasted.png — `4020:10726` "Post link_pasted" (header "Add post link")
- **Layout:**
  - Hero: "Paste the **post link** below. Solo will approve it within 4 hours." ("post link" lime).
  - URL field: link icon, "https://www.instagram.com/...", and a "Paste" button.
  - Info rows:
    - ⏳ "Once the post is approved. You will start earning cash for the views you get."
    - 👥 "You can track your view count and earnings on the submissions section of the Solo app."
  - CTA "Submit post link →".
- **Empty variant:** `Post link` `4020:10671`. Entry from the detail screen: `Add post link` `4020:9806`.

### 04d-link-submitted.png — `4020:11558` "Link submitted"
- **Layout:**
  - Back arrow; pill "⊡ Ask us anything".
  - Success icon in a ring.
  - "Your post has been submitted for **review!**", then "We'll send you a notification once its approved.".
  - "Learn how to use solo." cards (r10, chevron):
    - "Attempting a challenge / Things to do from start to submitting content for the challenge"
    - "KYC verification / Steps to complete your KYC verification to withdraw your winning cash"
  - CTA "Back to challenge →".

### 04f-post-live.png — `4020:8140` "Post live"
- Detail header as in 03a.
- Milestones "02/05", "Current views : 1024", with the ruler filled to 1k.
- The achieved card "1k views 🪙1,500" is lime; next cards "5k views 2500→3,750", "100k views 7,550".
- Sticky: "🪙30k of 1L distributed to creators", then a dashed green **"✓ Post is live"**.
- **Other states:**
  - `Post pending approval` (`4020:7719`)
  - `Don't delete the post!` (`4020:8439`)
  - `Validating your views!` (`4020:8749`)
  - `Re-submit post` (`4020:10238`)

### 04e-earnings-credited.png — `4020:9063` "Earnings credited"
- Detail header as in 03a, followed by:
  - A dashed green callout card: wallet icon in a lime tile, "1,500 will be credited!", "Your payout will be credited to your Solo wallet within 7 days.".
  - Milestones 02/05 with current views 1024.
  - Sticky: "🪙96k of 1L distributed to creators" and a dashed grey **"✓ Challenge ended"**.

### 05-leaderboard.png — `4020:11290` "Leaderboard (Before live)" (Leaderboard tab active)
- **Layout:**
  1. Detail header, with the segmented control on "Leaderboard".
  2. "Me" row: "@Hey_Thats_Me" with an outlined "View post ↗"; 3 stats split by dividers: "Your position #12" · "Your earnings 🪙1,500" · "Current views 15.2k".
  3. Podium: lime blocks for 2 and 3, a pink `#FF006B` block for 1, with round avatars above (1 is raised).
  4. Rank rows (353 w, r8). The left part holds rank, handle and a "View post ↗" mini button; the right dark part shows earnings and views:
     - #1 pink "@jayantsingxyz 🪙7,500 earnings 115k views" *(design typo shows "#2")*
     - #2 lime "@rivar 5,000 / 98k"
     - #3 lime "@coconut 5,000 / 98k"
     - #4 dark "@anish_bane_11 5,000 / 98k"
  5. Sticky CTA "Submit content".

### 06a-payouts.png — `4861:2673` "Payout - KYC done" (Payouts › Payouts - Updated)
- **Layout:**
  - Header: back, "Payout" (14 Bold centred), settings gear (opens `Payouts Settings` `4891:1908`).
  - Hero: 3D coin stack illustration (146×150) left; right: "total balance" (16 Bold lowercase, 50% white), then **"₹7,500"** (40 Bold).
  - Payment method block (353 w):
    - Top: r-top 12, 1 px border at 25%, with a Paytm-like logo, "payments are being sent to" (10 Medium, 50%), "870088123@paytm" (12 SemiBold, letter-spacing 2.88px) and "→".
    - Bottom: lime "withdraw" bar (h52, r-bottom 10, 16 SemiBold lowercase `#191919`).
  - "Transaction history" (14 SemiBold). Rows: 64 h, r10, 1 px dashed `#ffffff40`, icon 32, title 14 SemiBold, meta "date • status" 10 Medium at 30%, amount 20 SemiBold right.
    - "Barbie - on jiocinema" · 19/08/25 • credited to wallet · ₹1,000
    - "The legend of hanuman" · 19/08/25 • GST credited to wallet · ₹180
    - "Perfora campaign" · 19/08/25 • credit to wallet pending · ₹1,000, with an attached white footer button "⤒ upload invoice" (h38, r-bottom 16, `#191919` text)
    - "Wallet transaction" · 20/08/25 • sent to bank account · ₹2,500
    - "Perfora campaign" · 20/08/25 • Transaction failed (red ⚠ icon) · ₹1,500
    - "Perfora campaign" · 19/08/25 • credit to wallet pending (yellow ⚠) · ₹1,000, with footer "⤒ re-upload invoice"
  - The screenshot shows a coin glyph; the design-context text is "₹".
- **Payout states from the dev note on the page:**
  - pendingApproval "Pending approval"
  - cancelled "Payout cancelled"
  - rejected "[admin message]"
  - processing "Your payout is being processed"
  - completed "Payout successful"
  - Show UTR, amount, type, timestamp and UPI/bank in a bottom sheet.

### 06b-payouts-kyc-left.png — `4860:312` "Payout - KYC left"
- Same header and hero as 06a.
- The "withdraw" button is disabled (dim green with a 🔒).
- Card "⚠ **KYC required** / You need to verify your email and add you payout method to start receiving money. →" (dark red-tinted, red icon tile).
- "Transaction history 19/07/24", then a row "7,500 · Barbie - on jiocinema / credited to wallet".
- **KYC sub-flow (Payouts page):**
  - `KYC - email` `119:2213`
  - `Add email` `119:2872`…
  - `Email verified` `119:2278`
  - `Adding payout method` `119:2340`
  - `Adding UPI` `119:2698`
  - `Adding Bank accountI` `119:2739`
  - `Payout method added` `119:2404`

### 06c-withdraw.png — `119:1467` "Withdraw" (older; coin glyph)
- Blurred payout behind, with a "✕" circle.
- Bottom sheet: "total balance 7,500" plus a coin stack, "enter an amount to withdraw", input "3000" with an inline "Withdraw" button.

### 07a-profile.png — `1345:5983` "Profile/Cash boosts available"
- **Layout:**
  - Header: back, "Profile", gear (opens Settings).
  - Avatar 64 (ring); "@ existing_rn" (20 SemiBold); "📍 Bengaluru, India"; lime "✎ Edit profile" button.
  - Stats row with divider: "Cash earned **₹27.5k**" | "Views on solo **176.9k**" (icon circles).
  - Pink banner "⚡ 03 **cash boosts** available →" (r10, `#FF006B`).
  - Dark card "Earn **1.5x** cash boosts / Refer & earn →" (pink bolt in a ring).
  - "Past challenges" cards:
    - Hanuman image, "Barbie - on jiocinema", "views 540k", "Leaderboard 04/100", white box "Earnings ₹8,500"
    - the next card repeats the layout
- **Also:**
  - `Profile` `34:14789` (older)
  - `Edit Profile` `34:15128`
  - Onboarding 2.0 has a newer Profile/Wallet (`7202:29431`, `7292:51579`): wallet-balance lavender card, "Invite Friends to earn 50", "Start KYC 50", "All Profiles", plus a light Settings screen.

### 07b-settings.png — `34:14124` "Settings 01"
- **Layout:**
  - Header: back, "Settings".
  - Group "General" (muted 16):
    - 🔔 "App Notifications" with a toggle (off)
    - "Contact support ›"
    - "Rate us on appstore/playstore ›"
    - "Join community ›"
    - "Change language" with "⇄ english" underlined on the right
  - Group "Policy & account terms": "Privacy policy ›", "Terms of service ›".
  - Outlined button "⇥ Logout" (r10).
  - Red-tinted button "🗑 Delete account" (red text and border).
- **Variants:** `Settings 02`, `Delete account request` `34:14358`.

### 08a-dm-inbox.png — `5621:526` "Submissions" (Your collabs tab = DM inbox)
- **Layout:**
  - Title "Your submissions" (20 SemiBold, left).
  - Underline tabs "Your campaigns" | **"Your collabs"** (active, white underline).
  - Filter chips (r full): "All dm's" (active), "Barter deals", "Paid collab", "Open applications".
  - Conversation cards (353 w, r12, dark):
    - Brand logo circle 96 px with a type badge (pink "barter deal", yellow "⚡ paid collab", blue "open collab").
    - Name "Disney + hotstar" (16 SemiBold).
    - Time "12:45 pm" and a red unread badge "02".
    - Status pill "● collab pending approval" or yellow "● draft in-review".
    - Preview "lorem ipsum is simply dummy text of the s…" with double-tick.
  - Tab bar: Home · Pitch · **Submissions** (active).

### 08b-dm-thread.png — `4775:4860` "DM"
- **Layout:**
  - Header: back, brand logo avatar, "Disney+ Hotstar", "•••".
  - Grey top band: "About this collab:" with body text (12, 70%).
  - Date chip "March 01, 2025".
  - Outgoing bubble (right, dark, r12): "I'd like to do collab at 50,000".
  - Offer card bubble: "⚡ Paid collab" yellow pill, "Disney+ Hotstar", "Collab rate: 50,000", "Brief note:" and paragraphs.
  - Meta "✓ Sent • 10:26 am".
  - System row "📌 Collab request sent".
  - Composer: 📎, "Send a message...", ➤.
- **Variants:** `4775:4943` (adds "Product detail: Perfora - Purple Magic Teeth Whitening Serum"), `payment will be processed` `4775:7293`, `collab ended 1/2`, section "Collab DM - Barter flow" `5507:21680`.

### 08c-pitch-to-brands.png — `5621:732` "Pitch to brands"
- **Layout:**
  - Header: "Pitch to **brands**" (lime) / "Send requests to brands for collabs"; pink "Brand collabs" pill with badge 2.
  - "Your current brand collabs (5)" with "View all": a row of 100 px brand circles (Disney+ hotstar, DREAM11, Myntra…) with badges "⚡ Paid collab" or "⇄ Barter deal".
  - Chips: "Open applications" (active), "All Collabs", "Barter deals", "Paid collab".
  - 2-col grid cards:
    - "Request your favourite brand" with an outlined "request ↗"
    - "Hotstar collab" with a lime "Start a pitch ↗"
    - "Hotstar collab" (Dream11)
    - "Perfora collab"
  - Tab bar: Home · **Pitch** (active lime) · Submissions.

---

## Not captured / notes
- **Onboarding 2.0 (`7143:3683`)** is a *light-theme* redesign and is not part of the dark build:
  - Onboarding: "Start matching with the *biggest* campaigns", "Send your Draft. Get Matched. *Start Earning.*", "Enter *Mobile* Number", "Enter *OTP* sent on SMS", "What's your *instagram* handle", "Add your *youtube* account"
  - In-App Chat: "BRAND COLLABS" list, chat with "Ready to start ideating your content idea with us?" quick actions, "It's a match. *Get Posting!*"
  - Profile/Settings/Wallet
  - Home with HyperLocal (map), Inside Campaign variants for Product, Pitch and Brief campaigns
  - Screenshot sections `7276:22326`, `7276:22363`, `7276:23031` and `7276:24505` if that direction is wanted.
- Redesign Exploration (`6877:3431`), Home screen (`2:1186`), Inside challenge (`8:2969`) and Submission Page (`34:24721`) were not opened. The newer Flow-app and DM pages covered those features.
- Currency: the newest home and payout frames use "₹"; the campaign-detail cluster still uses coin glyphs with the same numbers.
- The shared prototype had no Figma variables (only `white #FFFFFF`). All hex values come from layer styles in get_design_context on `4222:312`, `4861:2673` and `4020:11629`.
