/**
 * Mock data for the replica, modelled on the Dev-handoff Figma (docs/solo-figma).
 * Live challenges use real brand art (public/brands): Gold Spot from Coca-Cola India's relaunch release, Wrapped from Spotify's newsroom,
 * the Coke Zero can photo from Wikimedia Commons (CC BY-SA 2.0). Other logos and photos come from the sck demo set (public/demo).
 */
import type { Hue } from "@/components/ui";

/** Where the creator is in a challenge. Drives the CTA at the bottom of the challenge screen. */
export type Stage =
  | "locked" // not eligible: too few followers, wrong city…
  | "full" // the whole pool is paid out
  | "open"
  | "in-review" | "changes" | "rejected" // the draft
  | "approved" | "link-review" | "link-rejected" // the post link
  | "live" | "removed" // tracked, or the post went missing
  | "validating" | "credited" | "ended" // after the challenge closes: checking views, paid, nothing earned
  | "missed"; // closed, and you never took part
/** Your post exists and counts: "Post approval" is reached. */
export const POSTED: Stage[] = ["live", "removed", "validating", "credited"];
export const CLOSED: Stage[] = ["validating", "credited", "ended", "missed"];

export interface Milestone {
  /** "Post approval" or a view count */
  label: string;
  views: number;
  /** your TOTAL earnings once this milestone is reached (not an increment); the last one is the challenge's max payout */
  reward: number;
}

export interface Challenge {
  id: string;
  brand: string;
  logo: string;
  title: string;
  cover: string;
  hue: Hue;
  formats: string[];
  /** derived: the last milestone's reward (set below the list, so the card and the ladder can never disagree) */
  maxPayout: number;
  /** payout before the boost, shown struck through on Home cards */
  wasPayout?: number;
  daysLeft: number;
  /** the challenge's full run, in days: the time-left pie shows daysLeft out of this */
  totalDays: number;
  pool: number;
  distributed: number;
  stage: Stage;
  currentViews: number;
  /** open early to a few creators; the day everyone else gets it */
  early?: string;
  /** upcoming: hours until it opens. The page is a preview (brief, payouts, a countdown, Remind me); nobody can submit yet */
  opensIn?: number;
  milestones: Milestone[];
  caption: string;
  hashtags: string[];
  mentions: string[];
  about: string[];
  dos: string[];
  donts: string[];
  payment: string[];
  aboutBrand: string;
  /** a cash boost is on: rewards are 25% higher than the challenge's own ladder */
  boosted?: boolean;
  /** the reviewer's words when something was sent back */
  note?: string;
  city?: string;
}

const MILESTONES = (base: number): Milestone[] => [
  { label: "Post approval", views: 0, reward: base },
  { label: "500", views: 500, reward: base * 3 },
  { label: "1k", views: 1000, reward: base * 6 },
  { label: "5k", views: 5000, reward: base * 15 },
  { label: "100k", views: 100000, reward: base * 30 },
  { label: "200k", views: 200000, reward: base * 40 },
];

export const CHALLENGES: Challenge[] = [
  {
    id: "coke-zero-black",
    brand: "Coca-Cola Zero Sugar",
    logo: "/brands/coke-zero-logo.svg",
    title: "Coca-Cola Zero",
    cover: "/brands/coke-zero-red.jpg",
    hue: "pink",
    formats: ["instagram reels", "face"],
    maxPayout: 8000,
    daysLeft: 11,
    totalDays: 30,
    pool: 100000,
    distributed: 30000,
    stage: "open",
    currentViews: 0,
    milestones: MILESTONES(200),
    caption: "Zero sugar, all the taste. Cracking one open 🖤 @cocacola_india",
    hashtags: ["#CokeZeroSugar", "#RealMagic", "#solo", "#creatorsolo"],
    mentions: ["@solo", "@cocacola_india"],
    about: [
      "Make a reel around the black can: the first crack, the first sip, the moment it fits your day.",
      "Ex: open on the can in the first 2 seconds, then cut to your meal, your match or your late-night edit.",
    ],
    dos: ["Show the black can in the first 3 seconds", "Keep the can chilled and the label facing camera", "Use trending or original audio"],
    donts: ["No other soft-drink brands in frame", "No health or calorie claims beyond 'zero sugar'", "Don't archive the post for 30 days"],
    payment: ["Rewards unlock as your views cross each milestone.", "Payouts are credited to your Solo wallet within 7 days of the challenge ending."],
    aboutBrand: "Coca-Cola Zero Sugar is Coca-Cola's real taste with zero sugar, from The Coca-Cola Company.",
  },
  {
    id: "goldspot-zing",
    brand: "Gold Spot",
    logo: "/brands/goldspot-logo.png",
    title: "Gold Spot · The Zing Thing is back",
    cover: "/brands/goldspot-cover.jpg",
    hue: "orange",
    formats: ["instagram reels", "no face"],
    maxPayout: 6000,
    daysLeft: 6,
    totalDays: 21,
    pool: 60000,
    distributed: 21000,
    stage: "in-review",
    currentViews: 0,
    milestones: MILESTONES(150),
    caption: "The Zing Thing is back, now in a can 🍊 @cocacola_india",
    hashtags: ["#GoldSpot", "#TheZingThing", "#solo"],
    mentions: ["@solo", "@cocacola_india"],
    about: ["Gold Spot is back after 26 years. Show someone's first sip, or your own nostalgia moment, with the new can."],
    dos: ["Show the can and its orange label clearly", "Bring in the 'Zing Thing' line, on screen or said out loud"],
    donts: ["No other orange drinks in frame", "No filters that change the can's colour"],
    payment: ["Credited within 7 days of approval."],
    aboutBrand: "Gold Spot, the orange fizz India grew up on since 1952, relaunched by Coca-Cola India in a can.",
  },
  {
    id: "spotify-wrapped",
    brand: "Spotify",
    logo: "/brands/spotify-logo.svg",
    title: "Spotify Wrapped 2026 · Your year in music",
    cover: "/brands/spotify-wrapped-cover.jpg?v=2", // ?v: browsers cached an older framed (letterboxed) file at this path
    hue: "violet",
    formats: ["instagram reels", "face"],
    maxPayout: 12000,
    daysLeft: 2,
    totalDays: 14,
    pool: 120000,
    distributed: 96000,
    stage: "live",
    currentViews: 1024,
    milestones: MILESTONES(300),
    caption: "My 2026 Wrapped said WHAT 😭 @spotifyindia",
    hashtags: ["#SpotifyWrapped", "#Wrapped2026", "#solo"],
    mentions: ["@solo", "@spotifyindia"],
    about: ["Open your 2026 Wrapped on camera and react to your top artist, top song and minutes listened. Real reactions only."],
    dos: ["Screen-record your Wrapped cards", "Show your top song playing"],
    donts: ["No unreleased or pirated music", "Don't edit the numbers on your cards"],
    payment: ["Rewards unlock as your views cross each milestone."],
    aboutBrand: "Spotify Wrapped is Spotify's yearly recap of what you listened to most.",
  },
];


/** More open challenges, for All challenges (search and filters). */
const more = (id: string, brand: string, logo: string, title: string, cover: string, hue: Hue, formats: string[], base: number, daysLeft: number, about: string): Challenge => ({
  id, brand, logo, title, cover, hue, formats, maxPayout: 0, daysLeft, totalDays: 30, pool: base * 400, distributed: base * 90, stage: "open", currentViews: 0,
  milestones: MILESTONES(base), caption: `${title} ✨`, hashtags: [`#${brand.replace(/\W/g, "")}`, "#solo"], mentions: ["@solo"], about: [about],
  dos: ["Show the product in the first 3 seconds", "Film in good light, vertical 9:16"], donts: ["No competing brands in frame", "Don't archive the post for 30 days"],
  payment: ["Rewards unlock as your views cross each milestone."], aboutBrand: `${brand} is looking for creators to show the product in real life.`,
});
CHALLENGES.push(
  // well-known brands with past campaigns on Solo / Meme'd;
  // covers are photos supplied by the design lead (public/demo/covers); the District sky carries its own wordmark.
  more("myntra-fitcheck", "Myntra", "/demo/brands/myntra.png", "Myntra · Fit check in 15 seconds", "/demo/covers/myntra.jpg", "pink", ["instagram reels", "face"], 200, 12, "One outfit, three ways. Switch looks on the beat and tag every piece from Myntra."),
  more("district-nightout", "District", "/demo/brands/district.png", "District · Your night, booked", "/demo/covers/district.jpg", "violet", ["instagram reels", "face"], 180, 8, "Take us to a gig, a film or a dinner you booked on District: the build-up, the moment, the crowd."),
  more("netflix-watchwithme", "Netflix", "/demo/brands/netflix.png", "Netflix · Pull up to Netflix House", "/demo/covers/netflix.jpg", "pink", ["instagram reels", "face"], 240, 5, "Pull up to Netflix House with your crew: the walk in, your favourite set, the photo you take home."),
  more("ferrero-golden", "Ferrero Rocher", "/demo/brands/ferrero.png", "Ferrero Rocher · The golden gift", "/demo/covers/ferrero.jpg", "orange", ["instagram reels", "no face"], 140, 18, "Show who gets your Ferrero Rocher this season, from the gold unwrap to their reaction."),
);
// only for creators with early access (rewards), until it opens to everyone
CHALLENGES.push({ ...more("wildcraft-weekend", "Wildcraft", "/demo/brands/wildcraft.png", "Wildcraft · Packed for the weekend", "/demo/work/backpack.jpg", "cyan", ["instagram reels", "no face"], 210, 30, "Pack one bag for two days away. Show what goes in, and where it ends up."), early: "Friday", distributed: 0 });
/** The ones Home shows; the rest are in All challenges. */
/** Home shows these first, in this order */
export const HOME_CHALLENGES = ["goldspot-zing", "coke-zero-black", "spotify-wrapped"];

/** Challenges that open soon (Variation B's Upcoming). Kept out of CHALLENGES so they never appear as open; their page
 *  is a preview with a countdown. Ids match lib/b-data.ts UPCOMING. */
export const SOON_CHALLENGES: Challenge[] = [
  { ...more("boat-airdopes", "boAt", "/demo/brands/boat.png", "boAt · Sound of your commute", "/demo/work/earbuds.jpg", "orange", ["instagram reels", "no face"], 200, 21,
    "Your commute, scored: the walk, the train, the street, with your earbuds setting the mood."), opensIn: 2 * 24 + 14.5, distributed: 0 },
  { ...more("wildcraft-weekend-up", "Wildcraft", "/demo/brands/wildcraft.png", "Wildcraft · Packed for the weekend", "/demo/work/backpack.jpg", "cyan", ["instagram reels", "no face"], 165, 21,
    "Pack for a weekend away in one bag, then show us where it took you."), opensIn: 6 * 24 + 9, distributed: 0 },
];

for (const c of [...CHALLENGES, ...SOON_CHALLENGES]) c.maxPayout = c.milestones[c.milestones.length - 1].reward;

/** Milestones reached so far, counting "Post approval" (which unlocks once the post is live). */
export const reachedMilestones = (c: Challenge, views = c.currentViews) =>
  c.milestones.filter((m) => (m.views === 0 ? POSTED.includes(c.stage) : POSTED.includes(c.stage) && views >= m.views)).length;
/** Total earned at a view count: the reward of the last milestone reached. */
export const earnedAt = (c: Challenge, views = c.currentViews) => {
  const n = reachedMilestones(c, views);
  return n ? c.milestones[n - 1].reward : 0;
};

export const challengeById = (id: string) => CHALLENGES.find((c) => c.id === id) ?? SOON_CHALLENGES.find((c) => c.id === id) ?? CHALLENGES[0];

/** A cash boost lifts every payout on one challenge by this much. */
export const BOOST = 0.25;
export const boosted = (c: Challenge): Challenge => {
  const milestones = c.milestones.map((m) => ({ ...m, reward: Math.round(m.reward * (1 + BOOST)) }));
  return { ...c, boosted: true, milestones, wasPayout: c.maxPayout, maxPayout: milestones[milestones.length - 1].reward };
};

/** How each stage reads everywhere (cards, lists): its label, tone, and which group it lives in under Submissions. */
export const STAGE: Record<Stage, { label: string; tone: "good" | "warn" | "bad" | "muted" | "next"; group: "action" | "review" | "live" | "done" | null }> = {
  locked: { label: "Not eligible", tone: "muted", group: null },
  full: { label: "Pool fully paid", tone: "muted", group: null },
  open: { label: "Open", tone: "muted", group: null },
  "in-review": { label: "Draft in review", tone: "warn", group: "review" },
  changes: { label: "Changes needed", tone: "bad", group: "action" },
  rejected: { label: "Draft not selected", tone: "muted", group: "done" },
  approved: { label: "Approved, time to post", tone: "next", group: "action" },
  "link-review": { label: "Post in review", tone: "warn", group: "review" },
  "link-rejected": { label: "Post needs a fix", tone: "bad", group: "action" },
  live: { label: "Post is live", tone: "good", group: "live" },
  removed: { label: "Post not found", tone: "bad", group: "action" },
  validating: { label: "Checking your views", tone: "warn", group: "live" },
  credited: { label: "Earnings credited", tone: "good", group: "done" },
  ended: { label: "Ended, nothing earned", tone: "muted", group: "done" },
  missed: { label: "Ended", tone: "muted", group: null },
};

/** "Pitch to brands": brands open to collab requests at your own rate */
/* wants: the idea they're after. makes: what they'd like from you. followers: who they reply to */
export const PITCH_BRANDS = [
  { id: "philips", brand: "Philips", logo: "/demo/brands/philips.png", cover: "/demo/work/keyboard.jpg", type: "Paid collab", rate: "₹10k–25k", wants: "One blade, three looks, one morning", makes: ["1 reel", "2 stories"], followers: "10k+", hue: "cyan" as Hue },
  { id: "district", brand: "District", logo: "/demo/brands/district.png", cover: "/demo/rewards/cinema.jpg", type: "Paid collab", rate: "₹8k–20k", wants: "Your Friday night, booked in one app", makes: ["1 reel", "3 stories"], followers: "5k+", hue: "violet" as Hue },
  { id: "skechers", brand: "Skechers", logo: "/demo/brands/skechers.png", cover: "/demo/rewards/shoe.jpg", type: "Barter deal", rate: "Sneakers + ₹2k", wants: "10,000 steps in one comfy pair", makes: ["1 reel"], followers: "5k+", hue: "cyan" as Hue },
  { id: "thumsup", brand: "Thums Up", logo: "/demo/brands/thumsup.png", cover: "/demo/rewards/pizza.jpg", type: "Open collab", rate: "Apply", wants: "Toofani Biryani Hunt 2: your city's best biryani", makes: ["1 reel", "5 photos"], followers: "Any size", hue: "pink" as Hue },
  { id: "plum", brand: "Plum", logo: "/demo/brands/plum.png", cover: "/demo/rewards/design.jpg", type: "Paid collab", rate: "₹5k–12k", wants: "Your night routine, kept honest", makes: ["1 reel", "3 stories"], followers: "5k+", hue: "violet" as Hue },
];
export type PitchBrand = (typeof PITCH_BRANDS)[number];

export const ME = {
  handle: "satish.makes",
  name: "Satish",
  avatar: "/demo/people/me-cat.jpg",
  location: "Bengaluru, India",
  ig: { posts: 214, followers: "18.4k", following: 351 },
  cashEarned: 27500,
  views: "176.9k",
  balance: 7500,
  upi: "870088123@paytm",
  boosts: 3,
  profileDone: 60,
};

/** Other creators on a challenge, by views. Earnings are derived from the challenge's own milestones. */
const BOARD = [
  { handle: "@ishita.frames", avatar: "/demo/people/ishita.jpg", views: 212000 },
  { handle: "@kabirdoesthings", avatar: "/demo/people/kabir.jpg", views: 115000 },
  { handle: "@meghna.eats", avatar: "/demo/people/meghna.jpg", views: 98000 },
  { handle: "@rohan.reels", avatar: "/demo/people/rohan.jpg", views: 96000 },
  { handle: "@sana.k", avatar: "/demo/people/sana.jpg", views: 61000 },
  { handle: "@vik.travels", avatar: "/demo/people/vikram.jpg", views: 54000 },
  { handle: "@tara.styles", avatar: "/demo/people/tara.jpg", views: 22000 },
];
export type BoardRow = { handle: string; avatar: string; views: string; earnings: number };
export const leaderboardFor = (c: Challenge): BoardRow[] =>
  BOARD.map((r) => ({ handle: r.handle, avatar: r.avatar, views: short(r.views), earnings: earnedAt({ ...c, stage: "live" }, r.views) }));
/** Your row on a challenge: same view count as the challenge screen, earnings from the same ladder. */
export const myRank = (c: Challenge) => ({
  position: c.currentViews > 0 && POSTED.includes(c.stage) ? 12 : null,
  views: c.currentViews.toLocaleString("en-IN"),
  earnings: earnedAt(c),
});

export interface Past { id: string; title: string; logo: string; cover: string; views: number; rank: number; of: number; earnings: number }
/** Finished challenges on the profile. Their earnings plus the live Spotify Wrapped one add up to ME.cashEarned,
 *  and their views plus Spotify Wrapped's add up to ME.views. */
export const PAST_CHALLENGES: Past[] = [
  { id: "spigen-drop", title: "Spigen · Drop test", logo: "/demo/brands/spigen.png", cover: "/demo/work/phone.jpg", views: 98000, rank: 4, of: 100, earnings: 12000 },
  { id: "hue-desk", title: "Hue Lights · Desk glow-up", logo: "/demo/brands/hue.png", cover: "/demo/work/banner.jpg", views: 54800, rank: 9, of: 100, earnings: 9000 },
  { id: "wildcraft-monsoon", title: "Wildcraft · Monsoon ready", logo: "/demo/brands/wildcraft.png", cover: "/demo/work/backpack.jpg", views: 23100, rank: 31, of: 100, earnings: 4700 },
];

export type TxState = "credited" | "gst" | "pending-invoice" | "sent" | "failed" | "reupload" | "processing" | "delayed" | "cancelled" | "rejected" | "spent" | "refund" | "cashback";
export interface Tx { id: string; title: string; date: string; amount: number; state: TxState; note?: string }
export const TRANSACTIONS: Tx[] = [
  { id: "t1", title: "Hue Lights · Desk glow-up", date: "19 Aug", amount: 1000, state: "credited" },
  { id: "t2", title: "Spigen · Drop test", date: "19 Aug", amount: 180, state: "gst" },
  { id: "t3", title: "Spotify Wrapped · React to your year", date: "19 Aug", amount: 1800, state: "pending-invoice" },
  { id: "t4", title: "Withdrawal to UPI", date: "20 Aug", amount: 2500, state: "sent" },
  { id: "t5", title: "Withdrawal to UPI", date: "20 Aug", amount: 1500, state: "failed", note: "Your bank declined it: the name on this UPI ID doesn't match your Solo profile." },
  { id: "t6", title: "Wildcraft · Monsoon ready", date: "20 Aug", amount: 1000, state: "reupload", note: "The invoice amount doesn't match the payout. It should read ₹1,000." },
];
/** TDS on withdrawals once yearly payouts cross ₹20,000 */
export const TDS_RATE = 0.01;
export const tdsOn = (amount: number, earned: number) => (earned > 20000 ? Math.round(amount * TDS_RATE) : 0);
export const MIN_WITHDRAW = 100;
export const TX_LABEL: Record<TxState, string> = {
  credited: "credited to wallet",
  gst: "GST credited to wallet",
  "pending-invoice": "waiting for your invoice",
  sent: "sent to your bank",
  failed: "withdrawal failed",
  processing: "on its way",
  delayed: "taking longer than usual",
  cancelled: "withdrawal cancelled",
  rejected: "withdrawal declined by Solo",
  reupload: "invoice sent back",
  spent: "spent on Solo",
  refund: "returned to wallet",
  cashback: "cashback",
};

export type CollabType = "barter deal" | "paid collab" | "open collab";
export type CollabStatus =
  | "collab pending approval" | "counter offer" | "declined" | "approved" | "brand replied"
  | "address needed" | "product shipped" | "product received" // barter
  | "draft in-review" | "payment processing" | "collab ended";
/** how each collab status reads, wherever it shows */
export const COLLAB_TONE: Record<CollabStatus, "good" | "warn" | "bad" | "muted" | "next"> = {
  "collab pending approval": "muted", "counter offer": "next", declined: "muted", approved: "good", "brand replied": "next",
  "address needed": "next", "product shipped": "warn", "product received": "next", "draft in-review": "warn", "payment processing": "warn", "collab ended": "muted",
};
export interface Collab { id: string; brand: string; logo: string; type: CollabType; status: CollabStatus; last: string; time: string; unread: number; rate?: number }
export const COLLABS: Collab[] = [
  { id: "philips", brand: "Philips", logo: "/demo/brands/philips.png", type: "paid collab", status: "brand replied", last: "Love the draft! Could you show the beard-to-stubble switch in the first 2s?", time: "12:45 pm", unread: 2 },
  { id: "district", brand: "District", logo: "/demo/brands/district.png", type: "paid collab", status: "collab pending approval", last: "I'd like to do a collab at ₹12,000", time: "11:20 am", unread: 0 },
  { id: "skechers", brand: "Skechers", logo: "/demo/brands/skechers.png", type: "barter deal", status: "draft in-review", last: "Draft submitted. We'll get back within 36 hours.", time: "Yesterday", unread: 1 },
  { id: "thumsup", brand: "Thums Up", logo: "/demo/brands/thumsup.png", type: "open collab", status: "approved", last: "You're in for Biryani Hunt 2! Brief and assets are attached.", time: "Mon", unread: 0 },
];

export const THREAD = {
  brand: "Philips",
  logo: "/demo/brands/philips.png",
  about: "Paid collab for the Philips OneBlade trimmer: one reel on your grid, collab-tagged with @philipsindia. Draft first, then post after approval.",
  rate: 12000,
  messages: [
    { from: "me" as const, text: "I'd like to do a collab at ₹12,000", time: "10:02 am" },
    { from: "brand" as const, text: "Hey Satish! Sounds good, sending over the brief.", time: "10:15 am" },
    { from: "me" as const, text: "Draft is up, would love feedback 🙌", time: "11:40 am" },
    { from: "brand" as const, text: "Love the draft! Could you show the beard-to-stubble switch in the first 2s?", time: "12:45 pm" },
  ],
};

export const inr = (n: number) => "₹" + Math.abs(n).toLocaleString("en-IN");
export const num = (n: number) => Math.abs(n).toLocaleString("en-IN");
/** 30000 of 100000 → "30k of 1L", the way the app writes the pool */
export const short = (n: number) => (n >= 100000 ? `${+(n / 100000).toFixed(1)}L` : n >= 1000 ? `${+(n / 1000).toFixed(1)}k` : `${n}`);
