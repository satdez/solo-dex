/**
 * Rewards: what a creator's wallet buys on Solo. Real rupees, never points, so nothing loses value while it sits there.
 * plan    the apps, storage and data a reel needs every month, cheaper when you pay here. This is what leads the screen
 * perk    help from Solo to earn more. Never sold: you find them in scratch cards
 * gear    partner products at a price that only works when you pay here
 * coupon  a small price from the wallet buys a big discount at a partner, once
 * Partners, plans and prices are all placeholders until there are real deals. (CapCut is left out: it's blocked in India.)
 */
interface Base { id: string; brand: string; logo?: string; title: string; cover: string; price: number }
export interface Gear extends Base {
  kind: "gear"; mrp: number;
  /** back in the wallet once the return window closes */
  cashback?: number;
  /** PITCH_BRANDS id: this brand also gives it for a reel */
  reel?: string;
  points: string[];
}
export interface Coupon extends Base { kind: "coupon"; off: number; cap: number; min: number; on: string; days: number; site: string }
export interface Term { label: string; days: number; mrp: number; price: number }
/** price, mrp and days are the chosen term's (planAt) */
export interface Plan extends Base {
  kind: "plan"; mrp: number; days: number; term: string; terms: Term[];
  /** what it's for, in a few words */
  use: string; points: string[]; site: string;
  /** turned on with your account there, or sent straight to your number */
  via: "account" | "number";
}
export interface Perk extends Base { kind: "perk"; obj: string; what: string; more: string; days?: number }
export type Offer = Gear | Coupon | Plan | Perk;

const plan = (p: Omit<Plan, "kind" | "mrp" | "price" | "days" | "term">): Plan => ({ kind: "plan", ...p, ...at(p.terms[0]) });
const at = (t: Term) => ({ mrp: t.mrp, price: t.price, days: t.days, term: t.label });
export const planAt = (p: Plan, i: number): Plan => ({ ...p, ...at(p.terms[i]) });
const terms = (m: [number, number], y: [number, number]): Term[] => [{ label: "1 month", days: 30, mrp: m[0], price: m[1] }, { label: "12 months", days: 365, mrp: y[0], price: y[1] }];

export const PLANS: Plan[] = [
  plan({ id: "inshot-pro", brand: "InShot", logo: "/demo/brands/inshot.jpg", title: "InShot Pro", use: "Edit reels, no watermark", cover: "/demo/rewards/edit.jpg", terms: terms([349, 199], [1499, 899]), site: "inshot.com", via: "account", points: ["No watermark and no ads", "Every filter, effect and transition", "Works on the phone you already edit on"] }),
  plan({ id: "epidemic-sound", brand: "Epidemic Sound", logo: "/demo/brands/epidemic.jpg", title: "Music for brand reels", use: "Songs cleared for paid posts", cover: "/demo/rewards/music.jpg", terms: terms([999, 599], [7200, 3600]), site: "epidemicsound.com", via: "account", points: ["Songs you can use in a paid reel", "Safe for brand posts, where trending songs often aren't", "Sound effects included"] }),
  plan({ id: "google-one", brand: "Google One", logo: "/demo/brands/googleone.jpg", title: "200 GB cloud storage", use: "Clear space on your phone", cover: "/demo/rewards/storage.jpg", terms: terms([210, 149], [2100, 1399]), site: "one.google.com", via: "account", points: ["Back up your raw clips and delete them from your phone", "Share big files with a brand by link", "Works on Android and iPhone"] }),
  plan({ id: "canva-pro", brand: "Canva", logo: "/demo/brands/canva.jpg", title: "Canva Pro", use: "Covers, text and media kits", cover: "/demo/rewards/design.jpg", terms: terms([500, 349], [4000, 2799]), site: "canva.com", via: "account", points: ["Reel covers that match", "Cut out backgrounds in one tap", "Media kit templates to send to brands"] }),
  plan({ id: "recharge", brand: "Any network", title: "Mobile recharge", use: "2 GB a day to upload on", cover: "/demo/rewards/recharge.jpg", terms: [{ label: "28 days", days: 28, mrp: 349, price: 319 }, { label: "84 days", days: 84, mrp: 859, price: 779 }], site: "", via: "number", points: ["2 GB of data every day", "Unlimited calls", "Adds on to your current pack"] }),
];
export const PERKS: Perk[] = [
  { kind: "perk", id: "perk-boost", brand: "Solo", title: "A cash boost", cover: "", price: 0, obj: "boost", what: "25% more on one challenge", more: "Put it on any challenge you haven't started. Every milestone you reach there pays 25% more." },
  { kind: "perk", id: "perk-early", brand: "Solo", title: "Early access", cover: "", price: 0, days: 30, obj: "calendar", what: "See new challenges 2 days before others", more: "For 30 days, new challenges open to you 2 days early, while the whole prize pool is still there." },
  { kind: "perk", id: "perk-review", brand: "Solo", title: "Profile review", cover: "", price: 0, obj: "verify-ig", what: "Find out what to fix and what to charge", more: "Someone from Solo goes through your Instagram and sends three things to fix, and a fair price for your reels." },
];
/** what a profile review comes back with */
export const REVIEW = {
  charge: "₹6,000 to ₹9,000",
  notes: [
    { title: "Say what you make in your bio", body: "A brand should know it's food and travel in one line." },
    { title: "Pin your three best brand reels", body: "Your Spigen drop test is your strongest. It's 40 posts down." },
    { title: "Show the product sooner", body: "Your reels that show it in the first 2 seconds get more full views." },
  ],
};
/** views at which a scratch card arrives */
const STEPS = [[10000, "10k"], [50000, "50k"], [250000, "250k"], [1000000, "1M"]] as const;
export function nextPick(views: string) {
  const v = parseFloat(views) * (/m/i.test(views) ? 1e6 : /k/i.test(views) ? 1e3 : 1);
  const m = Math.floor(v / 1e6) + 1; // past the last step: every next million
  const [n, label] = STEPS.find(([x]) => x > v) ?? [m * 1e6, `${m}M`];
  const left = n - v, short = (x: number, unit: string) => `${parseFloat(x.toFixed(1))}${unit}`;
  return { label, pct: Math.min(100, (v / n) * 100), left: left >= 1e6 ? short(left / 1e6, "M") : left >= 1000 ? short(left / 1000, "k") : `${Math.ceil(left)}` };
}

export const GEAR: Gear[] = [
  { kind: "gear", id: "voice-mic", brand: "Halo Studio", title: "Mic for voiceovers", cover: "/demo/rewards/mic.jpg", mrp: 3499, price: 1999, cashback: 150, points: ["Plugs into your phone or laptop", "Cuts fan and traffic noise", "Desk arm included"] },
  { kind: "gear", id: "phone-tripod", brand: "Halo Studio", title: "Tripod with phone holder", cover: "/demo/rewards/phone-tripod.jpg", mrp: 1799, price: 999, points: ["Up to 5 feet tall", "Turns a full circle", "Folds into a tote bag"] },
  { kind: "gear", id: "ring-stand", brand: "Halo Studio", title: "Phone stand with ring light", cover: "/demo/rewards/ring-stand.jpg", mrp: 2499, price: 1299, cashback: 100, points: ["10-inch light, 3 colours", "Holds any phone, upright or sideways", "Powered by USB"] },
  { kind: "gear", id: "spigen-case", brand: "Spigen", logo: "/demo/brands/spigen.png", title: "Rugged phone case", cover: "/demo/work/phone.jpg", mrp: 1499, price: 749, reel: "spigen", points: ["Survives a 4-foot drop", "Works with wireless charging", "Pick your phone at delivery"] },
  { kind: "gear", id: "boat-rockerz", brand: "boAt", logo: "/demo/brands/boat.png", title: "Wireless headphones", cover: "/demo/work/headphones.jpg", mrp: 3990, price: 1999, cashback: 150, points: ["60 hours on one charge", "Low delay, so edits stay in sync", "1-year warranty"] },
  { kind: "gear", id: "wildcraft-pack", brand: "Wildcraft", logo: "/demo/brands/wildcraft.png", title: "35L travel backpack", cover: "/demo/work/backpack.jpg", mrp: 4299, price: 2579, cashback: 200, points: ["Padded laptop sleeve", "Rain cover inside", "5-year warranty"] },
  { kind: "gear", id: "hue-bar", brand: "Hue Lights", logo: "/demo/brands/hue.png", title: "Colour light bar", cover: "/demo/work/banner.jpg", mrp: 6999, price: 4499, cashback: 300, points: ["16 million colours", "Stands up or sticks to your desk", "Set scenes from your phone"] },
];
export const COUPONS: Coupon[] = [
  { kind: "coupon", id: "movies", brand: "City Cinemas", title: "Movie tickets", on: "movie tickets", cover: "/demo/rewards/cinema.jpg", price: 100, off: 50, cap: 300, min: 300, days: 30, site: "citycinemas.example" },
  { kind: "coupon", id: "shoes", brand: "Strider", title: "Shoes", on: "shoes", cover: "/demo/rewards/shoe.jpg", price: 100, off: 50, cap: 1500, min: 999, days: 30, site: "strider.example" },
  { kind: "coupon", id: "coffee", brand: "Blue Tokai", logo: "/demo/brands/bluetokai.png", title: "Coffee", on: "coffee", cover: "/demo/rewards/coffee.jpg", price: 49, off: 40, cap: 200, min: 200, days: 15, site: "bluetokai.example" },
  { kind: "coupon", id: "pizza", brand: "Oven Club", title: "Pizza", on: "pizza", cover: "/demo/rewards/pizza.jpg", price: 79, off: 50, cap: 250, min: 299, days: 15, site: "ovenclub.example" },
];
export const OFFERS: Offer[] = [...PLANS, ...PERKS, ...GEAR, ...COUPONS];
export const offerById = (id: string) => OFFERS.find((o) => o.id === id) ?? OFFERS[0];
export const isGear = (o: Offer): o is Gear => o.kind === "gear";
export const isPlan = (o: Offer): o is Plan => o.kind === "plan";
export const isPerk = (o: Offer): o is Perk => o.kind === "perk";

/** what a coupon takes off a bill, before its own price */
export const couponOff = (c: Coupon, bill: number) => (bill < c.min ? 0 : Math.min(c.cap, Math.round((bill * c.off) / 100)));
/** the bill where the discount stops growing */
export const couponBest = (c: Coupon) => Math.round((c.cap * 100) / c.off);

/* ── scratch cards ── */
export type Prize = { kind: "cash"; amount: number } | { kind: "offer"; offer: string };
/** Sealed until you scratch it. `from`: the order that earned it. */
export interface ScratchCard { id: string; why: string; prize: Prize; open?: boolean; /** when you scratched it */ openedAt?: number; from?: string }
export const CARDS: ScratchCard[] = [
  { id: "s1", why: "You hit 50k views", prize: { kind: "cash", amount: 150 } },
  { id: "s2", why: "Hue Lights paid you", prize: { kind: "offer", offer: "inshot-pro" } },
  { id: "s0", why: "Your first challenge", prize: { kind: "offer", offer: "coffee" }, open: true },
];
/** what the next cards hold, in turn. Every one is worth having: there is no empty card */
export const PRIZES: Prize[] = [{ kind: "offer", offer: "perk-early" }, { kind: "cash", amount: 75 }, { kind: "offer", offer: "movies" }, { kind: "offer", offer: "perk-boost" }, { kind: "cash", amount: 200 }, { kind: "offer", offer: "perk-review" }];

/**
 * A silver card: a price of your own, always under the one in the store (a deal that isn't cheaper would be a letdown).
 * It's good once, on the first term of a plan. Who pays for the difference, Solo or the partner, is still open.
 */
export interface Deal { id: string; why: string; offer: string; price: number; open?: boolean; openedAt?: number; used?: boolean }
export const DEALS: Deal[] = [
  { id: "d1", why: "A deal for your covers", offer: "canva-pro", price: 249 },
  { id: "d2", why: "A deal for your voiceovers", offer: "voice-mic", price: 1699 },
  { id: "d3", why: "A deal for your music", offer: "epidemic-sound", price: 449 },
];
/** Tamil Nadu doesn't allow prizes by chance, so creators there choose their reward instead, and see their deals openly. Real builds: use the KYC address. */
export const choosesInstead = (place: string) => /tamil ?nadu|chennai|coimbatore|madurai|salem|tiruchi|trichy|vellore/i.test(place);
/** the offer at your own price, if you have an opened deal on it */
export function dealPrice<T extends Offer>(o: T, deals: Deal[], place: string): T {
  const x = deals.find((y) => y.offer === o.id && !y.used && (y.open || choosesInstead(place)));
  if (!x) return o;
  if (!isPlan(o)) return { ...o, price: x.price };
  return { ...o, price: o.term === o.terms[0].label ? x.price : o.price, terms: o.terms.map((t, i) => (i ? t : { ...t, price: x.price })) };
}

/** Something you bought or were given. */
export interface Owned {
  id: string; offer: string; date: string; paid: number;
  /** why it was free */
  gift?: string;
  state: "ready" | "used" | "expired" | "ordered" | "shipped" | "delivered" | "cancelled" | "returned"
    // a plan: `ready` until you turn it on, then active, then ended. A profile review: reviewing, then notes
    | "active" | "ended" | "reviewing" | "notes";
  /** a plan: how long you bought, and the account or number it's on */
  term?: string; days?: number; to?: string;
  code?: string; daysLeft?: number;
  cashback?: "waiting" | "credited";
  saved?: number;
}
export const OWNED: Owned[] = [
  { id: "o4", offer: "google-one", date: "2 Dec", paid: 149, state: "active", daysLeft: 16, days: 30, term: "1 month", to: "satish@example.com", saved: 61 },
  { id: "o1", offer: "coffee", date: "9 Dec", paid: 49, state: "ready", code: "SOLO-BT40-7QX", daysLeft: 8 },
  { id: "o2", offer: "boat-rockerz", date: "21 Nov", paid: 1999, state: "delivered", cashback: "credited", saved: 2141 },
  { id: "o3", offer: "pizza", date: "14 Nov", paid: 79, state: "used", code: "SOLO-OV50-2MK", saved: 171 },
];
export const OWNED_LABEL: Record<Owned["state"], string> = {
  ready: "Ready to use", used: "Used", expired: "Expired",
  ordered: "Order placed", shipped: "On its way", delivered: "Delivered", cancelled: "Cancelled", returned: "Returned",
  active: "On", ended: "Ended", reviewing: "Being reviewed", notes: "Your notes are in",
};
