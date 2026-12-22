"use client";

/**
 * Solo's demo state: one creator's whole situation (account, KYC, money, challenges, chats), shared by every screen,
 * so an action on one shows up on the others. A scene (lib/scenes.ts, opened with ?s=<id>) is a preset of this state
 * plus where to land. The board frames scenes; on a phone the progress lasts for the tab's session.
 */
import { usePathname } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import {
  CHALLENGES, COLLABS, ME, PAST_CHALLENGES, TRANSACTIONS, boosted, challengeById, earnedAt,
  type Challenge, type Collab, type Past, type Stage, type Tx,
} from "./data";
import { CARDS, DEALS, OWNED, PRIZES, dealPrice, isGear, isPerk, isPlan, offerById, type Deal, type Offer, type Owned, type ScratchCard } from "./rewards";
import { SCENES } from "./scenes";

export interface Progress { stage: Stage; views?: number; note?: string; boosted?: boolean; daysLeft?: number; distributed?: number; savedDraft?: boolean }
export interface Notif { id: string; obj: string; title: string; body: string; time: string; href: string; unread?: boolean }
export type Account = "active" | "review" | "rejected" | "blocked";
export type Kyc = "none" | "review" | "failed" | "verified";
/** The whole-app states that sit over any screen. */
export type System = "ok" | "loading" | "offline" | "error" | "update" | "maintenance" | "expired";

export interface Demo {
  account: Account;
  name: string; handle: string; avatar: string; place: string;
  profileDone: number;
  earned: number; views: string; week: number;
  balance: number;
  /** earned, but not in the wallet yet */
  pending: { title: string; amount: number; when: string }[];
  kyc: Kyc;
  email: string | null;
  upi: string | null;
  bank: { name: string; last4: string } | null;
  payTo: "upi" | "bank";
  txs: Tx[];
  prog: Record<string, Progress>;
  /** false: no challenges are running right now */
  challengesOn: boolean;
  boosts: number;
  boostHours: number | null;
  referrals: { name: string; avatar: string; state: "joined" | "posted" }[];
  notifs: Notif[];
  collabs: Collab[];
  past: Past[];
  /** coupons and orders, newest first */
  owned: Owned[];
  /** scratch cards, sealed and opened, newest first */
  cards: ScratchCard[];
  /** silver cards: prices of your own, sealed, opened or used */
  deals: Deal[];
  address: string | null;
  soldOut: string[];
  language: "English" | "हिन्दी";
  system: System;
}

const NOTIFS: Notif[] = [
  { id: "n1", obj: "post-live", title: "Spotify Wrapped crossed 1k views", body: "You've earned ₹1,800 so far. Next: ₹4,500 at 5k.", time: "2h", href: "/campaign/spotify-wrapped", unread: true },
  { id: "n2", obj: "paid-collab", title: "Philips replied to your draft", body: "Could you show the beard-to-stubble switch in the first 2s?", time: "3h", href: "/submissions/philips", unread: true },
  { id: "n3", obj: "invoice-upload", title: "Upload an invoice for ₹1,800", body: "We'll credit it within 24 hours of checking.", time: "Yesterday", href: "/payout" },
  { id: "n4", obj: "boost", title: "Your Coca-Cola Zero boost is on", body: "Every payout on it is 25% higher.", time: "Mon", href: "/campaign/coke-zero-black" },
  { id: "n5", obj: "calendar", title: "3 new challenges this week", body: "New ones drop every Monday.", time: "Mon", href: "/challenges" },
];

export const BASE: Demo = {
  account: "active",
  name: ME.name, handle: ME.handle, avatar: ME.avatar, place: ME.location,
  profileDone: 100,
  earned: ME.cashEarned, views: ME.views, week: 4200,
  balance: ME.balance,
  pending: [{ title: "Spotify Wrapped 2026", amount: 1800, when: "within 7 days of the challenge ending" }],
  kyc: "verified", email: "satish@example.com",
  upi: ME.upi, bank: null, payTo: "upi",
  txs: TRANSACTIONS,
  prog: { "coke-zero-black": { stage: "open", boosted: true } },
  challengesOn: true,
  boosts: ME.boosts, boostHours: null,
  referrals: [
    { name: "ishita.frames", avatar: "/demo/people/ishita.jpg", state: "posted" },
    { name: "rohan.reels", avatar: "/demo/people/rohan.jpg", state: "joined" },
  ],
  notifs: NOTIFS,
  collabs: COLLABS,
  past: PAST_CHALLENGES,
  owned: OWNED, cards: CARDS, deals: DEALS, address: "Flat 4B, 12th Main, Bengaluru 560038", soldOut: [],
  language: "English",
  system: "ok",
};

/** Someone who just signed up: nothing earned, nothing sent, no KYC. */
export const FRESH: Partial<Demo> = {
  profileDone: 40, earned: 0, views: "0", week: 0, balance: 0, pending: [],
  kyc: "none", email: null, upi: null, bank: null, txs: [],
  prog: { "goldspot-zing": { stage: "open" }, "spotify-wrapped": { stage: "open", views: 0 } },
  boosts: 1, referrals: [], collabs: [], past: [], owned: [], cards: [], address: null,
  notifs: [{ id: "w", obj: "challenge", title: "Welcome to Solo", body: "Pick a challenge, send a draft, get paid for the views.", time: "now", href: "/challenges", unread: true }],
};

/* ── store ── */
const KEY = "solo-demo-v1";
let demo: Demo = BASE;
/** Where a scene lands, and what's already open there (a step, a sheet). Used once, by the first screen. */
let landing: { path: string; ui: Record<string, unknown> } | null = null;
const subs = new Set<() => void>();
const framed = () => window.parent !== window || new URLSearchParams(location.search).get("bare") === "1";
const save = () => { if (!framed()) try { sessionStorage.setItem(KEY, JSON.stringify(demo)); } catch {} };

if (typeof window !== "undefined") {
  const scene = SCENES.find((s) => s.id === new URLSearchParams(location.search).get("s"));
  if (scene) {
    demo = { ...BASE, ...(scene.fresh ? FRESH : {}), ...scene.state };
    landing = { path: location.pathname, ui: scene.ui ?? {} };
    save();
  } else if (!framed()) {
    try { demo = { ...BASE, ...JSON.parse(sessionStorage.getItem(KEY) || "{}") }; } catch {}
  }
  // the board's "Skip the wait" reaches the framed app this way
  window.addEventListener("message", (e) => { if (e.origin === location.origin && e.data === "solo-skip") skipWait(); });
}

export const getDemo = () => demo;
export function setDemo(patch: Partial<Demo> | ((d: Demo) => Partial<Demo>)) {
  demo = { ...demo, ...(typeof patch === "function" ? patch(demo) : patch) };
  save();
  subs.forEach((f) => f());
}
const subscribe = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };
export const useDemo = () => useSyncExternalStore(subscribe, getDemo, () => BASE);
/** An offer at the price this creator pays: the store's, or their own once a silver card is open. */
export function usePriced() {
  const { deals, place } = useDemo();
  return <T extends Offer>(o: T) => dealPrice(o, deals, place);
}

/** What the scene wants already open on this screen ({} in normal use). Read once, on mount. */
export function useSceneUi<T extends Record<string, unknown>>(): Partial<T> {
  const path = usePathname();
  return useState(() => {
    if (landing?.path !== path) return {};
    return landing.ui as Partial<T>;
  })[0];
}

/** Called on every navigation: once you leave the landing screen, coming back opens it normally. */
export const leaveLanding = (path: string) => { if (landing && landing.path !== path) landing = null; };

/* ── challenges, with your progress on them ── */
export function merge(c: Challenge, p?: Progress): Challenge {
  const out: Challenge = p
    ? { ...c, stage: p.stage, currentViews: p.views ?? c.currentViews, note: p.note, daysLeft: p.daysLeft ?? c.daysLeft, distributed: p.distributed ?? c.distributed }
    : c;
  return p?.boosted ? boosted(out) : out;
}
export const useChallenge = (id: string) => merge(challengeById(id), useDemo().prog[id]);
export const useChallenges = () => {
  const { prog, owned } = useDemo();
  // early ones are only there for someone who picked early access, and come first
  const early = owned.some((o) => o.offer === "perk-early" && o.state === "active");
  return CHALLENGES.filter((c) => early || !c.early).sort((a, b) => Number(!!b.early) - Number(!!a.early)).map((c) => merge(c, prog[c.id]));
};
export function setProgress(id: string, p: Partial<Progress>) {
  setDemo((d) => {
    const c = merge(challengeById(id), d.prog[id]);
    return { prog: { ...d.prog, [id]: { ...d.prog[id], stage: c.stage, views: c.currentViews, boosted: c.boosted, ...p } } };
  });
}
export function notify(n: Omit<Notif, "id" | "time" | "unread">) {
  setDemo((d) => ({ notifs: [{ ...n, id: `n${Date.now()}`, time: "now", unread: true }, ...d.notifs] }));
}

/** Plays the other side (Solo's team, the bank, the brand): moves whatever is waiting one step on. */
export function skipWait() {
  const d = demo;
  if (d.account === "review") return setDemo({ account: "active" });
  if (d.kyc === "review") { setDemo({ kyc: "verified" }); return notify({ obj: "verify-ig", title: "You're verified", body: "You can withdraw your earnings now.", href: "/payout" }); }
  const rev = d.owned.find((x) => x.state === "reviewing");
  if (rev) { setOwned(rev.id, { state: "notes" }); return notify({ obj: "verify-ig", title: "Your profile notes are in", body: "Three things to fix, and what to charge.", href: "/rewards/mine" }); }
  // an order you placed: shipped, delivered, then the cashback once it can't be returned
  const o = d.owned.find((x) => x.state === "ordered" || x.state === "shipped" || (x.state === "delivered" && x.cashback === "waiting"));
  if (o) {
    const offer = offerById(o.offer);
    if (o.state !== "delivered") {
      const state = o.state === "ordered" ? "shipped" : "delivered";
      setOwned(o.id, { state });
      return notify({ obj: "barter-deal", title: state === "shipped" ? `${offer.title} is on its way` : `${offer.title} was delivered`, body: state === "shipped" ? "It arrives in 2 to 4 days." : o.cashback ? "Your cashback lands in 7 days." : "You can return it for 7 days.", href: "/rewards/mine" });
    }
    const back = (isGear(offer) && offer.cashback) || 0;
    setOwned(o.id, { cashback: "credited", saved: (o.saved ?? 0) + back });
    setDemo((x) => ({ balance: x.balance + back, txs: [{ id: `b${Date.now()}`, title: offer.title, date: "Today", amount: back, state: "cashback" }, ...x.txs] }));
    return notify({ obj: "cash-coin", title: `₹${back} cashback is in your wallet`, body: `From ${offer.title}.`, href: "/payout" });
  }
  const ids = Object.keys(d.prog).reverse().concat(CHALLENGES.map((c) => c.id));
  for (const id of ids) {
    const c = merge(challengeById(id), d.prog[id]);
    const href = `/campaign/${id}`;
    if (c.stage === "in-review") { setProgress(id, { stage: "approved" }); return notify({ obj: "submission", title: `${c.brand} approved your draft`, body: "Post it, then add the link.", href }); }
    if (c.stage === "link-review") { setProgress(id, { stage: "live", views: 640 }); return notify({ obj: "post-live", title: "Your post is live", body: "Views update every 4 hours.", href }); }
    if (c.stage === "live") return setProgress(id, { stage: "validating", views: Math.max(5200, c.currentViews), daysLeft: 0 });
    if (c.stage === "validating") {
      const amount = earnedAt(c);
      // "earned" already counts what was pending for this challenge
      const counted = d.pending.filter((p) => c.title.startsWith(p.title)).reduce((n, p) => n + p.amount, 0);
      setProgress(id, { stage: "credited" });
      setDemo((x) => ({
        balance: x.balance + amount, earned: x.earned + amount - counted,
        pending: x.pending.filter((p) => !c.title.startsWith(p.title)),
        txs: [{ id: `c${Date.now()}`, title: c.title, date: "Today", amount, state: "credited" }, ...x.txs],
      }));
      earnCard(`${c.brand.replace(" Zero Sugar", "")} paid`);
      return notify({ obj: "cash-coin", title: `₹${amount.toLocaleString("en-IN")} credited`, body: `From ${c.title}.`, href: "/payout" });
    }
  }
  const tx = d.txs.find((t) => t.state === "processing" || t.state === "delayed");
  if (tx) setDemo({ txs: d.txs.map((t) => (t === tx ? { ...t, state: "sent" } : t)) });
}

export const resetDemo = () => { demo = BASE; try { sessionStorage.removeItem(KEY); } catch {} subs.forEach((f) => f()); };

/** Updates a brand chat (or opens one, for a new pitch). */
export function setCollab(id: string, patch: Partial<Collab>, create?: Collab) {
  setDemo((d) => ({ collabs: d.collabs.some((c) => c.id === id) ? d.collabs.map((c) => (c.id === id ? { ...c, ...patch, time: "now" } : c)) : create ? [create, ...d.collabs] : d.collabs }));
}

/* ── rewards ── */
/** the number you signed up with */
export const PHONE = "+91 98765 43210";
export const setOwned = (id: string, p: Partial<Owned>) => setDemo((d) => ({ owned: d.owned.map((o) => (o.id === id ? { ...o, ...p } : o)) }));
const code = (o: Offer) => `SOLO-${o.id.slice(0, 2).toUpperCase()}${o.kind === "coupon" ? o.off : ""}-${Math.random().toString(36).slice(2, 5).toUpperCase()}`;

/** Takes the money (wallet first, the rest by UPI) and hands over the coupon, the plan or the order. `gift`: it's free. */
export function buyOffer(o: Offer, gift?: string): Owned {
  const now = Date.now();
  const base = { id: `b${now}`, offer: o.id, date: "Today", paid: gift ? 0 : o.price, gift };
  // a plan that's already on gets longer; it doesn't become a second one
  const on = isPlan(o) ? demo.owned.find((x) => x.offer === o.id && x.state === "active") : undefined;
  const own: Owned = isGear(o) ? { ...base, state: "ordered", saved: o.mrp - o.price, cashback: o.cashback ? "waiting" : undefined }
    : isPlan(o) ? { ...base, state: on || o.via === "number" ? "active" : "ready", term: o.term, days: o.days + (on?.daysLeft ?? 0), daysLeft: o.days + (on?.daysLeft ?? 0), to: on?.to ?? (o.via === "number" ? PHONE : undefined), saved: (gift ? o.mrp : o.mrp - o.price) + (on?.saved ?? 0) }
    : isPerk(o) ? { ...base, state: o.id === "perk-review" ? "reviewing" : "active", days: o.days, daysLeft: o.days }
    : { ...base, state: "ready", code: code(o), daysLeft: o.days };
  setDemo((d) => {
    const wallet = gift ? 0 : Math.min(d.balance, o.price);
    const title = isGear(o) ? o.title : isPlan(o) ? `${o.title}, ${o.term}` : `${o.title} coupon`;
    return {
      // a boost goes with your other boosts
      ...(o.id === "perk-boost" ? { boosts: d.boosts + 1 } : { owned: [own, ...d.owned.filter((x) => x !== on)] }),
      // a deal is good once
      ...(gift ? {} : { deals: d.deals.map((x) => (x.offer === o.id && x.price === o.price ? { ...x, used: true } : x)) }),
      balance: d.balance - wallet,
      txs: wallet ? [{ id: `p${now}`, title, date: "Today", amount: wallet, state: "spent", note: own.id }, ...d.txs] : d.txs,
    };
  });
  if (!gift && (isGear(o) || isPlan(o))) earnCard("Gift for buying", own.id);
  return own;
}
/** A new sealed card. What's in it is set now; you find out when you scratch it. */
export function earnCard(why: string, from?: string) {
  const id = `s${Date.now()}`;
  setDemo((d) => ({ cards: [{ id, why, from, prize: PRIZES[Math.max(0, d.cards.length - CARDS.length) % PRIZES.length] }, ...d.cards] }));
  notify({ obj: "barter-deal", title: "You got a scratch card", body: `${why}. Find out what's inside.`, href: `/rewards?scratch=${id}` });
}
/** Scratched through: the prize is yours. `choice`: picked by hand, where prizes by chance aren't allowed. */
export function openCard(id: string, choice?: string) {
  const c = demo.cards.find((x) => x.id === id);
  if (!c || c.open) return;
  const prize = choice ? ({ kind: "offer", offer: choice } as const) : c.prize;
  setDemo((d) => ({
    cards: d.cards.map((x) => (x.id === id ? { ...x, prize, open: true, openedAt: Date.now() } : x)),
    ...(prize.kind === "cash" ? { balance: d.balance + prize.amount, txs: [{ id: `g${Date.now()}`, title: "Scratch card", date: "Today", amount: prize.amount, state: "cashback" as const }, ...d.txs] } : {}),
  }));
  if (prize.kind === "offer") buyOffer(offerById(prize.offer), c.why);
}
/** A silver card, scratched through: its price is now yours everywhere. */
export const openDeal = (id: string) => setDemo((d) => ({ deals: d.deals.map((x) => (x.id === id ? { ...x, open: true, openedAt: Date.now() } : x)) }));
/** Cancelled, returned or never used: everything you paid goes back to the wallet. */
export function refundOffer(own: Owned, state: "cancelled" | "returned" | "expired") {
  setOwned(own.id, { state, cashback: undefined, saved: 0 });
  if (own.paid) setDemo((d) => ({ deals: d.deals.map((x) => (x.offer === own.offer && x.price === own.paid ? { ...x, used: false } : x)), balance: d.balance + own.paid, txs: [{ id: `r${Date.now()}`, title: offerById(own.offer).title, date: "Today", amount: own.paid, state: "refund" }, ...d.txs] }));
}
