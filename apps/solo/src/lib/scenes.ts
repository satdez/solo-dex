/**
 * Every flow and state of the Solo app, by name. Open one with /any-path?s=<id>: the board (desktop) and /flows
 * (phone) list them. A scene is a preset of the demo state (lib/demo.ts) plus what's already open on the screen it
 * lands on (`ui`, read by useSceneUi). Add a state here and it shows up everywhere.
 */
import type { Demo, Notif } from "./demo";
import { COLLABS, TRANSACTIONS } from "./data";
import { CARDS, DEALS, OWNED, type Owned, type Prize } from "./rewards";

export interface Scene {
  id: string;
  label: string;
  path: string;
  /** start from a brand-new creator instead of the usual one */
  fresh?: boolean;
  state?: Partial<Demo>;
  ui?: Record<string, unknown>;
}
export interface Flow { id: string; label: string; groups: { label: string; scenes: Scene[] }[] }

const COKE = "/campaign/coke-zero-black";
const coke = (stage: Demo["prog"][string]["stage"], extra: object = {}): Partial<Demo> => ({ prog: { "coke-zero-black": { stage, boosted: true, ...extra } } });
const collab = (status: (typeof COLLABS)[number]["status"], id: string, last: string): Partial<Demo> => ({ collabs: COLLABS.map((c) => (c.id === id ? { ...c, status, last, time: "now", unread: 1 } : c)) });
const tx = (state: (typeof TRANSACTIONS)[number]["state"], title: string, amount: number, note?: string) => ({ txs: [{ id: "s1", title, date: "Today", amount, state, note }, ...TRANSACTIONS.filter((t) => t.state === "credited" || t.state === "sent" || t.state === "gst")] });
const own = (state: Owned["state"]): Owned => ({ id: "own", offer: "ring-stand", date: "Today", paid: 1299, state, cashback: "waiting", saved: 1200 });
const plan = (state: Owned["state"], extra: Partial<Owned> = {}): Owned => ({ id: "own", offer: "inshot-pro", date: "Today", paid: 199, state, term: "1 month", days: 30, daysLeft: 30, saved: 150, ...extra });
const perk = (offer: string, state: Owned["state"]): Owned => ({ id: "own", offer, date: "Today", paid: 0, gift: "50k views", state, days: 30, daysLeft: 30 });
const won = (prize: Prize): Partial<Demo> => ({ cards: [{ id: "w", why: "You hit 50k views", prize, open: true }, ...CARDS.slice(1)] });
const need = (obj: string, title: string, body: string, href: string): Notif => ({ id: "s", obj, title, body, href, time: "now", unread: true });

export const FLOWS: Flow[] = [
  {
    id: "start", label: "Sign up and sign in",
    groups: [
      { label: "Open the app", scenes: [
        { id: "splash", label: "Splash", path: "/onboarding", fresh: true, ui: { step: "splash", hold: true } },
        { id: "intro", label: "Intro", path: "/onboarding", fresh: true, ui: { step: "intro" } },
        { id: "language", label: "Language", path: "/onboarding", fresh: true, ui: { step: "intro", sheet: "language" } },
      ] },
      { label: "Mobile number", scenes: [
        { id: "phone", label: "Enter number", path: "/onboarding", fresh: true, ui: { step: "phone" } },
        { id: "phone-wrong", label: "Invalid number", path: "/onboarding", fresh: true, ui: { step: "phone", phone: "1234567890", tried: true } },
        { id: "phone-country", label: "Country picker", path: "/onboarding", fresh: true, ui: { step: "phone", sheet: "country" } },
        { id: "signin", label: "Sign in (returning)", path: "/onboarding", ui: { step: "phone", mode: "in", phone: "9876543210" } },
      ] },
      { label: "OTP", scenes: [
        { id: "otp", label: "Enter OTP", path: "/onboarding", fresh: true, ui: { step: "otp", phone: "9876543210" } },
        { id: "otp-wrong", label: "Wrong code", path: "/onboarding", fresh: true, ui: { step: "otp", phone: "9876543210", otp: "1111", otpError: "wrong" } },
        { id: "otp-expired", label: "Code expired", path: "/onboarding", fresh: true, ui: { step: "otp", phone: "9876543210", otpError: "expired" } },
        { id: "otp-locked", label: "Too many tries", path: "/onboarding", fresh: true, ui: { step: "otp", phone: "9876543210", otpError: "locked" } },
      ] },
      { label: "Instagram", scenes: [
        { id: "ig", label: "Enter username", path: "/onboarding", fresh: true, ui: { step: "ig" } },
        { id: "ig-search", label: "Searching", path: "/onboarding", fresh: true, ui: { step: "ig", ig: "satish.makes", igState: "searching", hold: true } },
        { id: "ig-missing", label: "Not found", path: "/onboarding", fresh: true, ui: { step: "ig", ig: "satishmakess", igState: "missing" } },
        { id: "ig-private", label: "Private account", path: "/onboarding", fresh: true, ui: { step: "ig", ig: "satish.private", igState: "private" } },
        { id: "ig-taken", label: "Already linked", path: "/onboarding", fresh: true, ui: { step: "ig", ig: "satish.makes", igState: "taken" } },
        { id: "ig-small", label: "Too few followers", path: "/onboarding", fresh: true, ui: { step: "ig", ig: "satish.new", igState: "small" } },
        { id: "ig-confirm", label: "Confirm account", path: "/onboarding", fresh: true, ui: { step: "ig", ig: "satish.makes", sheet: "confirm" } },
      ] },
      { label: "Verify it's yours", scenes: [
        { id: "verify", label: "Paste emojis", path: "/onboarding", fresh: true, ui: { step: "verify" } },
        { id: "verify-checking", label: "Checking bio", path: "/onboarding", fresh: true, ui: { step: "verify", checking: true, hold: true } },
        { id: "verify-failed", label: "Couldn't verify", path: "/onboarding", fresh: true, ui: { step: "verify", failed: true } },
      ] },
      { label: "Finish", scenes: [
        { id: "invite", label: "Invite code", path: "/onboarding", fresh: true, ui: { step: "invite" } },
        { id: "invite-ok", label: "Code accepted", path: "/onboarding", fresh: true, ui: { step: "invite", code: "ISHITA24", codeState: "ok" } },
        { id: "invite-bad", label: "Code not valid", path: "/onboarding", fresh: true, ui: { step: "invite", code: "XYZ12", codeState: "bad" } },
        { id: "notify", label: "Notifications", path: "/onboarding", fresh: true, ui: { step: "notify" } },
        { id: "welcome", label: "You're in", path: "/onboarding", fresh: true, ui: { step: "welcome" } },
        { id: "review", label: "Account in review", path: "/onboarding", fresh: true, state: { account: "review" }, ui: { step: "review" } },
        { id: "rejected", label: "Account not approved", path: "/onboarding", fresh: true, state: { account: "rejected" }, ui: { step: "rejected" } },
        { id: "resume", label: "Pick up where you left", path: "/onboarding", fresh: true, ui: { step: "resume" } },
      ] },
    ],
  },
  {
    id: "home", label: "Home",
    groups: [
      { label: "Home", scenes: [
        { id: "home", label: "Earning creator", path: "/" },
        { id: "home-new", label: "First time", path: "/", fresh: true },
        { id: "home-action", label: "Draft approved", path: "/", state: { ...coke("approved") } },
        { id: "home-changes", label: "Changes needed", path: "/", state: { ...coke("changes") } },
        { id: "home-failed", label: "Payout failed", path: "/", state: tx("failed", "Withdrawal to UPI", 1500, "Your bank declined it: the name on this UPI ID doesn't match your Solo profile.") },
        { id: "home-boost", label: "Boost running", path: "/", state: { boostHours: 47 } },
        { id: "home-empty", label: "No live challenges", path: "/", state: { challengesOn: false } },
        { id: "home-review", label: "Account in review", path: "/", fresh: true, state: { account: "review" } },
        { id: "home-blocked", label: "Account blocked", path: "/", state: { account: "blocked" } },
      ] },
      { label: "Notifications", scenes: [
        { id: "notifs", label: "Notifications", path: "/notifications" },
        { id: "notifs-empty", label: "Nothing yet", path: "/notifications", state: { notifs: [] } },
      ] },
      { label: "All challenges", scenes: [
        { id: "all", label: "All challenges", path: "/challenges" },
        { id: "all-filter", label: "Filters", path: "/challenges", ui: { filters: true } },
        { id: "all-none", label: "No results", path: "/challenges", ui: { q: "sneakers" } },
      ] },
    ],
  },
  {
    id: "challenge", label: "Challenge",
    groups: [
      { label: "Before you join", scenes: [
        { id: "ch-open", label: "Open", path: "/campaign/myntra-fitcheck" },
        { id: "ch-boosted", label: "Boost applied", path: COKE },
        { id: "ch-boost", label: "Choose a boost", path: "/campaign/myntra-fitcheck", ui: { sheet: "boost" } },
        { id: "ch-video", label: "Sample video playing", path: COKE, ui: { video: true } },
        { id: "ch-closing", label: "Closing today", path: COKE, state: coke("open", { daysLeft: 0 }) },
        { id: "ch-full", label: "Pool fully paid", path: COKE, state: coke("full", { distributed: 100000 }) },
        { id: "ch-locked", label: "Not eligible", path: COKE, state: coke("locked") },
        { id: "ch-pending", label: "Account in review", path: COKE, fresh: true, state: { account: "review" } },
        { id: "ch-missed", label: "Ended, didn't join", path: COKE, state: coke("missed", { daysLeft: 0, distributed: 96000 }) },
      ] },
      { label: "Draft", scenes: [
        { id: "ch-review", label: "Draft in review", path: COKE, state: coke("in-review") },
        { id: "ch-changes", label: "Changes needed", path: COKE, state: coke("changes") },
        { id: "ch-rejected", label: "Draft not selected", path: COKE, state: coke("rejected") },
        { id: "ch-approved", label: "Approved, time to post", path: COKE, state: coke("approved") },
      ] },
      { label: "Post", scenes: [
        { id: "ch-link", label: "Post in review", path: COKE, state: coke("link-review") },
        { id: "ch-linkbad", label: "Post needs a fix", path: COKE, state: coke("link-rejected") },
        { id: "ch-live0", label: "Live, no views yet", path: COKE, state: coke("live", { views: 0 }) },
        { id: "ch-live", label: "Live and earning", path: "/campaign/spotify-wrapped" },
        { id: "ch-removed", label: "Post not found", path: COKE, state: coke("removed", { views: 1420 }) },
      ] },
      { label: "After it closes", scenes: [
        { id: "ch-validating", label: "Checking your views", path: COKE, state: coke("validating", { views: 5210, daysLeft: 0, distributed: 92000 }) },
        { id: "ch-credited", label: "Earnings credited", path: COKE, state: coke("credited", { views: 5210, daysLeft: 0, distributed: 96000 }) },
        { id: "ch-ended", label: "Ended, nothing earned", path: COKE, state: coke("ended", { views: 0, daysLeft: 0, distributed: 96000 }) },
      ] },
      { label: "Leaderboard", scenes: [
        { id: "lb", label: "You're ranked", path: "/campaign/spotify-wrapped", ui: { tab: "leaderboard" } },
        { id: "lb-out", label: "Not ranked yet", path: COKE, ui: { tab: "leaderboard" } },
        { id: "lb-empty", label: "Nobody posted yet", path: "/campaign/myntra-fitcheck", ui: { tab: "leaderboard", emptyBoard: true } },
      ] },
    ],
  },
  {
    id: "submit", label: "Submit",
    groups: [
      { label: "Pick a video", scenes: [
        { id: "sub", label: "Start", path: `${COKE}/submit` },
        { id: "sub-ask", label: "Gallery permission", path: `${COKE}/submit`, ui: { sheet: "ask" } },
        { id: "sub-denied", label: "Permission denied", path: `${COKE}/submit`, ui: { denied: true } },
        { id: "sub-gallery", label: "Choose from gallery", path: `${COKE}/submit`, ui: { sheet: "gallery" } },
        { id: "sub-long", label: "Video too long", path: `${COKE}/submit`, ui: { picked: 4 } },
        { id: "sub-saved", label: "Saved draft", path: `${COKE}/submit`, ui: { picked: 0, caption: "Zero sugar, all the taste 🖤", saved: true } },
      ] },
      { label: "Send the draft", scenes: [
        { id: "sub-ready", label: "Video and caption", path: `${COKE}/submit`, ui: { picked: 0, caption: "Zero sugar, all the taste 🖤 @cocacola_india #solo" } },
        { id: "sub-check", label: "Check before sending", path: `${COKE}/submit`, ui: { picked: 0, caption: "Zero sugar, all the taste 🖤 @cocacola_india", sheet: "check" } },
        { id: "sub-upload", label: "Uploading", path: `${COKE}/submit`, ui: { picked: 0, step: "uploading", hold: true } },
        { id: "sub-failed", label: "Upload failed", path: `${COKE}/submit`, ui: { picked: 0, step: "failed" } },
        { id: "sub-sent", label: "Draft sent", path: `${COKE}/submit`, state: coke("in-review"), ui: { step: "sent" } },
        { id: "sub-fix", label: "Send a new version", path: `${COKE}/submit`, state: coke("changes") },
      ] },
      { label: "Add the post link", scenes: [
        { id: "link", label: "Paste link", path: `${COKE}/submit`, state: coke("approved"), ui: { step: "link" } },
        { id: "link-bad", label: "Not an Instagram link", path: `${COKE}/submit`, state: coke("approved"), ui: { step: "link", url: "https://youtube.com/shorts/aB3x", tried: true } },
        { id: "link-other", label: "Someone else's post", path: `${COKE}/submit`, state: coke("approved"), ui: { step: "link", url: "https://www.instagram.com/rohan.reels/reel/C9xk2Lp", tried: true } },
        { id: "link-used", label: "Link already used", path: `${COKE}/submit`, state: coke("approved"), ui: { step: "link", url: "https://www.instagram.com/reel/USED01", tried: true } },
        { id: "link-sent", label: "Link sent", path: `${COKE}/submit`, state: coke("link-review"), ui: { step: "linked" } },
      ] },
    ],
  },
  {
    id: "submissions", label: "Submissions and chats",
    groups: [
      { label: "Your challenges", scenes: [
        { id: "subs", label: "All stages", path: "/submissions", state: { prog: { "coke-zero-black": { stage: "approved", boosted: true }, "myntra-fitcheck": { stage: "changes" }, "hue-mood": { stage: "credited", views: 5400, daysLeft: 0 } } }, ui: { tab: "campaigns" } },
        { id: "subs-empty", label: "None yet", path: "/submissions", fresh: true, ui: { tab: "campaigns" } },
      ] },
      { label: "Your collabs", scenes: [
        { id: "collabs", label: "Chats", path: "/submissions", ui: { tab: "collabs" } },
        { id: "collabs-empty", label: "None yet", path: "/submissions", fresh: true, ui: { tab: "collabs" } },
      ] },
      { label: "Pitch to a brand", scenes: [
        { id: "pitch", label: "Brands", path: "/pitch" },
        { id: "pitch-write", label: "Write a pitch", path: "/pitch/plum" },
        { id: "pitch-low", label: "Rate outside range", path: "/pitch/plum", ui: { rate: "40000", note: "I'd love to show your serum in my desk routine." } },
        { id: "pitch-sent", label: "Pitch sent", path: "/pitch/plum", ui: { sent: true, rate: "8000" } },
      ] },
      { label: "Brand chat", scenes: [
        { id: "chat-wait", label: "Waiting for the brand", path: "/submissions/district" },
        { id: "chat-counter", label: "Counter offer", path: "/submissions/district", state: collab("counter offer", "district", "We can do ₹9,000 for one reel. Works?") },
        { id: "chat-declined", label: "Declined", path: "/submissions/district", state: collab("declined", "district", "Not this time, our budget is full for December.") },
        { id: "chat-accepted", label: "Accepted", path: "/submissions/district", state: collab("approved", "district", "You're in! The brief is attached.") },
        { id: "chat", label: "Feedback on a draft", path: "/submissions/philips" },
        { id: "chat-failed", label: "Message not sent", path: "/submissions/philips", ui: { failedMsg: true } },
        { id: "chat-paying", label: "Payment on its way", path: "/submissions/philips", state: collab("payment processing", "philips", "Post looks great. Payment is on its way.") },
        { id: "chat-ended", label: "Collab ended", path: "/submissions/philips", state: collab("collab ended", "philips", "Thanks for this one!") },
      ] },
      { label: "Barter", scenes: [
        { id: "barter-address", label: "Address needed", path: "/submissions/skechers", state: collab("address needed", "skechers", "Where should we send your sneakers?") },
        { id: "barter-form", label: "Add address", path: "/submissions/skechers", state: collab("address needed", "skechers", "Where should we send your sneakers?"), ui: { sheet: "address" } },
        { id: "barter-shipped", label: "Product shipped", path: "/submissions/skechers", state: collab("product shipped", "skechers", "Your sneakers are on the way.") },
        { id: "barter-received", label: "Received, make the reel", path: "/submissions/skechers", state: collab("product received", "skechers", "Great! Send your draft here.") },
      ] },
    ],
  },
  {
    id: "payout", label: "Payout",
    groups: [
      { label: "Payout", scenes: [
        { id: "pay", label: "Ready to withdraw", path: "/payout" },
        { id: "pay-new", label: "Nothing earned yet", path: "/payout", fresh: true },
        { id: "pay-low", label: "Below the minimum", path: "/payout", state: { balance: 60 } },
        { id: "pay-pending", label: "What's coming", path: "/payout", ui: { sheet: "pending" } },
      ] },
      { label: "KYC", scenes: [
        { id: "kyc-need", label: "KYC needed", path: "/payout", state: { kyc: "none", upi: null } },
        { id: "kyc-email", label: "Email", path: "/payout/kyc", state: { kyc: "none", upi: null, email: null } },
        { id: "kyc-code", label: "Email code", path: "/payout/kyc", state: { kyc: "none", upi: null, email: null }, ui: { step: "code", email: "satish@example.com" } },
        { id: "kyc-pan", label: "PAN", path: "/payout/kyc", state: { kyc: "none", upi: null }, ui: { step: "pan" } },
        { id: "kyc-panbad", label: "PAN not valid", path: "/payout/kyc", state: { kyc: "none", upi: null }, ui: { step: "pan", pan: "ABCD1234", tried: true } },
        { id: "kyc-name", label: "Confirm name", path: "/payout/kyc", state: { kyc: "none", upi: null }, ui: { step: "name", pan: "ABCPS1234K" } },
        { id: "kyc-sent", label: "Sent for checking", path: "/payout/kyc", state: { kyc: "review", upi: null }, ui: { step: "review" } },
        { id: "kyc-review", label: "Payout while checking", path: "/payout", state: { kyc: "review", upi: null } },
        { id: "kyc-failed", label: "KYC failed", path: "/payout", state: { kyc: "failed", upi: null } },
        { id: "kyc-done", label: "Verified", path: "/payout/kyc", state: { kyc: "verified", upi: null }, ui: { step: "done" } },
      ] },
      { label: "Where money goes", scenes: [
        { id: "method-none", label: "Add a method", path: "/payout", state: { upi: null } },
        { id: "method", label: "Choose UPI or bank", path: "/payout/method" },
        { id: "upi-check", label: "Checking UPI", path: "/payout/method", ui: { step: "upi", upi: "satish@okaxis", checking: true, hold: true } },
        { id: "upi-found", label: "Name matches", path: "/payout/method", ui: { step: "upi", upi: "satish@okaxis", found: "match" } },
        { id: "upi-mismatch", label: "Name doesn't match", path: "/payout/method", ui: { step: "upi", upi: "rahul@okaxis", found: "mismatch" } },
        { id: "upi-none", label: "UPI not found", path: "/payout/method", ui: { step: "upi", upi: "nobody@okaxis", found: "missing" } },
        { id: "bank", label: "Bank account", path: "/payout/method", ui: { step: "bank" } },
        { id: "bank-bad", label: "Accounts don't match", path: "/payout/method", ui: { step: "bank", acc: "50100234567890", acc2: "50100234567800", ifsc: "HDFC0001234", tried: true } },
      ] },
      { label: "Withdraw", scenes: [
        { id: "wd", label: "Amount", path: "/payout", ui: { sheet: "withdraw" } },
        { id: "wd-over", label: "More than you have", path: "/payout", ui: { sheet: "withdraw", amount: "9000" } },
        { id: "wd-check", label: "Check before sending", path: "/payout", ui: { sheet: "withdraw", step: "review" } },
        { id: "wd-done", label: "On its way", path: "/payout", ui: { sheet: "withdraw", step: "done" } },
      ] },
      { label: "Transactions", scenes: [
        { id: "tx", label: "Details", path: "/payout", ui: { tx: "t4" } },
        { id: "tx-processing", label: "On its way", path: "/payout", state: tx("processing", "Withdrawal to UPI", 2500), ui: { tx: "s1" } },
        { id: "tx-delayed", label: "Taking longer", path: "/payout", state: tx("delayed", "Withdrawal to UPI", 2500, "Your bank hasn't confirmed yet. Most clear within 24 hours."), ui: { tx: "s1" } },
        { id: "tx-failed", label: "Failed", path: "/payout", ui: { tx: "t5" } },
        { id: "tx-rejected", label: "Declined by Solo", path: "/payout", state: tx("rejected", "Withdrawal to UPI", 2500, "Views on one post are being rechecked. The amount is back in your wallet."), ui: { tx: "s1" } },
        { id: "tx-cancelled", label: "Cancelled", path: "/payout", state: tx("cancelled", "Withdrawal to UPI", 2500, "You cancelled this. The amount is back in your wallet."), ui: { tx: "s1" } },
        { id: "tx-invoice", label: "Invoice needed", path: "/payout", ui: { tx: "t3" } },
        { id: "tx-invoicebad", label: "Invoice sent back", path: "/payout", ui: { tx: "t6" } },
      ] },
    ],
  },
  {
    id: "rewards", label: "Rewards",
    groups: [
      { label: "Browse", scenes: [
        { id: "rw-pay", label: "On Payout", path: "/payout" },
        { id: "rw", label: "Rewards", path: "/rewards" },
        { id: "rw-new", label: "New creator", path: "/rewards", fresh: true },
        { id: "rw-apps", label: "Apps and data", path: "/rewards", ui: { show: "apps" } },
        { id: "rw-grow", label: "Grow on Solo", path: "/rewards", ui: { show: "grow" } },
        { id: "rw-gear", label: "Gear only", path: "/rewards", ui: { show: "gear" } },
        { id: "rw-coupons", label: "Treats only", path: "/rewards", ui: { show: "coupons" } },
        { id: "rw-reel", label: "Free for a reel", path: "/rewards", ui: { show: "reel" } },
      ] },
      { label: "Scratch cards", scenes: [
        { id: "sc", label: "Sealed", path: "/rewards", ui: { card: "s1" } },
        { id: "sc-half", label: "Halfway", path: "/rewards", ui: { card: "s1", start: "half" } },
        { id: "sc-cash", label: "Won cashback", path: "/rewards", state: won({ kind: "cash", amount: 150 }), ui: { card: "w", start: "done" } },
        { id: "sc-app", label: "Won an app plan", path: "/rewards", state: won({ kind: "offer", offer: "inshot-pro" }), ui: { card: "w", start: "done" } },
        { id: "sc-coupon", label: "Won a coupon", path: "/rewards", state: won({ kind: "offer", offer: "movies" }), ui: { card: "w", start: "done" } },
        { id: "sc-boost", label: "Won a boost", path: "/rewards", state: won({ kind: "offer", offer: "perk-boost" }), ui: { card: "w", start: "done" } },
        { id: "sc-deals", label: "Only silver cards left", path: "/rewards", state: { cards: CARDS.map((c) => ({ ...c, open: true })) } },
        { id: "sc-deal-open", label: "Silver cards opened", path: "/rewards", state: { cards: CARDS.map((c) => ({ ...c, open: true })), deals: DEALS.map((x) => ({ ...x, open: true })) } },
        { id: "sc-deal-buy", label: "Buy at your price", path: "/rewards/canva-pro", state: { deals: DEALS.map((x) => ({ ...x, open: true })) } },
        { id: "sc-none", label: "No cards left", path: "/rewards", state: { cards: CARDS.map((c) => ({ ...c, open: true })), deals: [] } },
        { id: "sc-pick", label: "Choose instead (Tamil Nadu)", path: "/rewards", state: { place: "Chennai, India" }, ui: { card: "s1" } },
      ] },
      { label: "Buy an app plan", scenes: [
        { id: "pl", label: "Editing app", path: "/rewards/inshot-pro" },
        { id: "pl-year", label: "For 12 months", path: "/rewards/inshot-pro", ui: { term: 1 } },
        { id: "pl-music", label: "Music for brand reels", path: "/rewards/epidemic-sound" },
        { id: "pl-check", label: "Check before paying", path: "/rewards/inshot-pro", ui: { step: "review" } },
        { id: "pl-on", label: "Paid, turn it on", path: "/rewards/mine", state: { owned: [plan("ready"), ...OWNED] }, ui: { item: "own" } },
        { id: "pl-taken", label: "Account has a plan", path: "/rewards/mine", state: { owned: [plan("ready"), ...OWNED] }, ui: { item: "own", taken: true } },
        { id: "pl-active", label: "Plan is on", path: "/rewards/mine", state: { owned: [plan("active", { to: "satish@example.com", daysLeft: 21 }), ...OWNED] }, ui: { item: "own" } },
        { id: "pl-ending", label: "Ends in 2 days", path: "/rewards/mine", state: { owned: [plan("active", { to: "satish@example.com", daysLeft: 2 }), ...OWNED] } },
        { id: "pl-more", label: "Add more time", path: "/rewards/inshot-pro", state: { owned: [plan("active", { to: "satish@example.com", daysLeft: 2 })] } },
        { id: "pl-ended", label: "Plan ended", path: "/rewards/mine", state: { owned: [plan("ended", { date: "16 Nov", daysLeft: 0 })] }, ui: { item: "own" } },
        { id: "pl-data", label: "Mobile recharge", path: "/rewards/recharge" },
        { id: "pl-datadone", label: "Recharge done", path: "/rewards/recharge", ui: { step: "done" } },
      ] },
      { label: "Grow on Solo", scenes: [
        { id: "gr-early", label: "Early access is on", path: "/rewards/mine", state: { cards: [], owned: [perk("perk-early", "active")] }, ui: { item: "own" } },
        { id: "gr-challenge", label: "A challenge open early", path: "/challenges", state: { cards: [], owned: [perk("perk-early", "active")] } },
        { id: "gr-review", label: "Profile being reviewed", path: "/rewards/mine", state: { cards: [], owned: [perk("perk-review", "reviewing")] }, ui: { item: "own" } },
        { id: "gr-notes", label: "Profile notes", path: "/rewards/mine", state: { cards: [], owned: [perk("perk-review", "notes")] }, ui: { item: "own" } },
      ] },
      { label: "Buy gear", scenes: [
        { id: "gear", label: "Product", path: "/rewards/ring-stand" },
        { id: "gear-reel", label: "Also free for a reel", path: "/rewards/spigen-case" },
        { id: "gear-short", label: "Wallet covers part", path: "/rewards/ring-stand", state: { balance: 620 } },
        { id: "gear-kyc", label: "KYC needed", path: "/rewards/ring-stand", state: { kyc: "none", upi: null } },
        { id: "gear-out", label: "Sold out", path: "/rewards/wildcraft-pack", state: { soldOut: ["wildcraft-pack"] } },
        { id: "gear-check", label: "Check your order", path: "/rewards/ring-stand", ui: { step: "review" } },
        { id: "gear-split", label: "Wallet plus UPI", path: "/rewards/ring-stand", state: { balance: 620 }, ui: { step: "review" } },
        { id: "gear-address", label: "No address yet", path: "/rewards/ring-stand", state: { address: null }, ui: { step: "review" } },
        { id: "gear-paying", label: "Paying", path: "/rewards/ring-stand", ui: { step: "paying", hold: true } },
        { id: "gear-failed", label: "Payment failed", path: "/rewards/ring-stand", state: { balance: 620 }, ui: { step: "failed" } },
        { id: "gear-done", label: "Order placed", path: "/rewards/ring-stand", ui: { step: "done" } },
      ] },
      { label: "Buy a coupon", scenes: [
        { id: "cp", label: "Movie coupon", path: "/rewards/movies" },
        { id: "cp-check", label: "Check before paying", path: "/rewards/movies", ui: { step: "review" } },
        { id: "cp-done", label: "Coupon ready", path: "/rewards/movies", ui: { step: "done" } },
      ] },
      { label: "Yours", scenes: [
        { id: "mine", label: "What you have", path: "/rewards/mine", state: { owned: [own("ordered"), ...OWNED] } },
        { id: "mine-empty", label: "Nothing yet", path: "/rewards/mine", state: { owned: [] } },
        { id: "mine-code", label: "Use a coupon", path: "/rewards/mine", ui: { item: "o1" } },
        { id: "mine-used", label: "Coupon used", path: "/rewards/mine", ui: { item: "o3" } },
        { id: "mine-expired", label: "Coupon expired", path: "/rewards/mine", state: { owned: [{ ...OWNED[1], state: "expired", daysLeft: 0 }] }, ui: { item: "o1" } },
        { id: "mine-ordered", label: "Order placed", path: "/rewards/mine", state: { owned: [own("ordered")] }, ui: { item: "own" } },
        { id: "mine-shipped", label: "On its way", path: "/rewards/mine", state: { owned: [own("shipped")] }, ui: { item: "own" } },
        { id: "mine-delivered", label: "Delivered, cashback coming", path: "/rewards/mine", state: { owned: [own("delivered")] }, ui: { item: "own" } },
        { id: "mine-returned", label: "Returned", path: "/rewards/mine", state: { owned: [{ ...own("returned"), cashback: undefined }] }, ui: { item: "own" } },
        { id: "tx-spent", label: "In your history", path: "/payout", state: { balance: 6201, txs: [{ id: "s1", title: "Phone stand with ring light", date: "Today", amount: 1299, state: "spent" }, ...TRANSACTIONS] }, ui: { tx: "s1" } },
      ] },
    ],
  },
  {
    id: "profile", label: "Profile and settings",
    groups: [
      { label: "Profile", scenes: [
        { id: "me", label: "Profile", path: "/profile" },
        { id: "me-new", label: "New creator", path: "/profile", fresh: true },
        { id: "me-edit", label: "Edit profile", path: "/profile/edit" },
        { id: "me-ig", label: "Change Instagram", path: "/profile/edit", ui: { sheet: "ig" } },
        { id: "me-badge", label: "Milestone unlocked", path: "/profile", ui: { unlocked: true } },
      ] },
      { label: "Boosts and referrals", scenes: [
        { id: "boosts", label: "Boosts ready", path: "/profile/boosts" },
        { id: "boosts-on", label: "Boost running", path: "/profile/boosts", state: { boostHours: 47, boosts: 2 } },
        { id: "boosts-none", label: "None left", path: "/profile/boosts", state: { boosts: 0, prog: { "coke-zero-black": { stage: "open" } } } },
        { id: "refer", label: "Refer and earn", path: "/profile/refer" },
        { id: "refer-new", label: "Nobody joined yet", path: "/profile/refer", state: { referrals: [] } },
      ] },
      { label: "Settings", scenes: [
        { id: "settings", label: "Settings", path: "/settings" },
        { id: "set-lang", label: "Language", path: "/settings", ui: { sheet: "language" } },
        { id: "set-logout", label: "Log out", path: "/settings", ui: { sheet: "logout" } },
        { id: "set-delete", label: "Delete account", path: "/settings", ui: { sheet: "delete" } },
        { id: "set-deleted", label: "Deletion requested", path: "/settings", ui: { sheet: "deleted" } },
      ] },
      { label: "Help", scenes: [
        { id: "help", label: "Help", path: "/help" },
        { id: "help-new", label: "Raise a ticket", path: "/help", ui: { sheet: "ticket" } },
        { id: "help-sent", label: "Ticket open", path: "/help", ui: { ticket: true } },
      ] },
    ],
  },
  {
    id: "system", label: "Everywhere",
    groups: [
      { label: "Loading", scenes: [
        { id: "load-home", label: "Home", path: "/", state: { system: "loading" } },
        { id: "load-list", label: "Submissions", path: "/submissions", state: { system: "loading" } },
        { id: "load-pay", label: "Payout", path: "/payout", state: { system: "loading" } },
      ] },
      { label: "Problems", scenes: [
        { id: "offline", label: "No internet", path: "/", state: { system: "offline" } },
        { id: "error", label: "Something went wrong", path: "/", state: { system: "error" } },
        { id: "maintenance", label: "Maintenance", path: "/", state: { system: "maintenance" } },
        { id: "update", label: "Update needed", path: "/", state: { system: "update" } },
        { id: "expired", label: "Signed out", path: "/", state: { system: "expired" } },
      ] },
    ],
  },
];

// the alerts that go with a state, so the bell agrees with the screen
for (const f of FLOWS) for (const g of f.groups) for (const s of g.scenes) {
  if (s.id === "home-action") s.state!.notifs = [need("submission", "Coca-Cola approved your draft", "Post it within 48 hours, then add the link.", COKE)];
  if (s.id === "home-changes") s.state!.notifs = [need("submission", "Coca-Cola asked for changes", "Show the black can in the first 3 seconds.", COKE)];
}

export const SCENES: Scene[] = FLOWS.flatMap((f) => f.groups.flatMap((g) => g.scenes));
export const sceneUrl = (s: Scene) => `${s.path}?s=${s.id}`;
