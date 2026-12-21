"use client";

import Link from "next/link";
import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { Check, Copy, MapPin, Smartphone } from "@/components/icons";
import { COUPONS, OWNED_LABEL, PERKS, REVIEW, couponBest, couponOff, isGear, isPerk, isPlan, nextPick, offerById, type Coupon, type Gear, type Offer, type Owned, type Perk, type Plan } from "@/lib/rewards";
import { PHONE, buyOffer, refundOffer, setDemo, setOwned, useDemo, usePriced } from "@/lib/demo";
import { num } from "@/lib/data";
import { AddressSheet } from "./address-sheet";
import { Field, Notice, Obj, Row, Rows, Spinner, Status, Timeline, type Tone } from "./flow";
import { InfoSheet, StepList, toast } from "./kit";
import { useMediaTint } from "./media-tint";
import { SwapIcon, useCopied } from "./motion";
import { Button, Card, Hero, Progress, SoftButton, cx } from "./ui";
import { UpiMark } from "./upi-mark";
import { EarnedCard } from "./scratch";
import { Line } from "./withdraw-sheet";
import "@/app/rewards.css";

/* ───────────── cards ───────────── */

/** A partner's mark: their app icon or logo, else the thing itself. */
export function Mark({ o, size = 44 }: { o: Offer; size?: number }) {
  return (
    <span className="rw-mark" style={{ width: size, height: size }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {o.logo ? <img src={o.logo} alt="" className="size-full object-cover" /> : <Smartphone size={size * 0.5} strokeWidth={1.75} />}
    </span>
  );
}
/** "a month" reads better than "for 1 month" */
export const per = (p: Plan) => (p.days === 30 ? "a month" : p.days === 365 ? "a year" : `for ${p.term}`);

/** The apps a reel needs, as one list: what it's for, then what it costs here. */
export function PlanRows({ plans }: { plans: Plan[] }) {
  const { owned } = useDemo();
  const priced = usePriced();
  return (
    <div className="card v-card divide-y divide-line overflow-hidden">
      {plans.map(priced).map((p) => {
        const on = owned.find((x) => x.offer === p.id && x.state === "active");
        return (
          <Link key={p.id} href={`/rewards/${p.id}`} className="flex items-center gap-3.5 p-4 transition-colors active:bg-raised">
            <Mark o={p} />
            <span className="min-w-0 flex-1"><span className="block truncate text-[15px] font-semibold">{p.title}</span><span className="mt-0.5 block truncate text-[13px] text-muted">{p.use}</span></span>
            {on ? <Status tone="good">{on.daysLeft} days left</Status>
              : <span className="text-right"><span className="block text-[16px] font-semibold tnum">₹{num(p.price)}</span><span className="block text-[12px] text-muted line-through tnum">₹{num(p.mrp)}</span></span>}
          </Link>
        );
      })}
    </div>
  );
}

/** Help to earn more. Solo never sells these: they turn up in scratch cards. */
export function GrowRows({ onOpen }: { onOpen: (p: Perk) => void }) {
  return (
    <Rows>
      {PERKS.map((p) => <Row key={p.id} obj={p.obj} title={p.title} body={p.what} onClick={() => onOpen(p)} />)}
    </Rows>
  );
}
/** What a perk does, and how to get it. */
export function PerkInfo({ p, onScratch, onClose }: { p: Perk; onScratch: () => void; onClose: () => void }) {
  const d = useDemo();
  const sealed = d.cards.some((c) => !c.open);
  return (
    <InfoSheet title={p.title} onClose={onClose}>
      <Obj obj={p.obj} size={72} className="-ml-1" />
      <p className="mt-4 text-[15px] leading-[1.45] text-muted">{p.more}</p>
      <p className="mt-3 text-[15px] leading-[1.45] font-semibold">{sealed ? "It's free, and it can be in your next scratch card." : `It's free. You can find it in scratch cards. Your next one comes at ${nextPick(d.views).label} views, or when a challenge pays you.`}</p>
      {sealed ? <Button block className="mt-6" onClick={onScratch}>Scratch a card</Button> : <Link href="/challenges" className="btn v-jelly mt-6 w-full">Find a challenge</Link>}
    </InfoSheet>
  );
}

/** A partner product. The photo dissolves into the card, like every cover in the app. */
export function GearCard({ o: listed, rail }: { o: Gear | Plan; rail?: boolean }) {
  const o = usePriced()(listed);
  const tint = useMediaTint(o.cover);
  const out = useDemo().soldOut.includes(o.id);
  return (
    <Link href={`/rewards/${o.id}`} className={rail ? "w-[178px] shrink-0" : "min-w-0"}>
      <Card className="v-media flex h-full flex-col overflow-hidden" style={tint ? ({ "--media": tint } as CSSProperties) : undefined}>
        <div className="v-media__img relative h-[116px] overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={o.cover} alt="" className={cx("size-full object-cover", out && "opacity-50 saturate-0")} />
          {isPlan(o) && o.logo && <span className="absolute bottom-3 left-3 z-[1]"><Mark o={o} size={38} /></span>}
        </div>
        <div className="v-media__body flex flex-1 flex-col p-3">
          <div className="truncate text-[12px] text-muted">{isPlan(o) ? o.use : o.brand}</div>
          <div className="mt-0.5 line-clamp-2 text-[14px] leading-[1.25] font-semibold">{o.title}</div>
          <div className="mt-auto flex items-baseline gap-1.5 pt-2">
            <span className="text-[16px] font-semibold tnum">₹{num(o.price)}</span>
            <span className="text-[12px] text-muted line-through tnum">₹{num(o.mrp)}</span>
            {isPlan(o) && <span className="text-[12px] text-muted">{per(o)}</span>}
          </div>
          <div className="mt-0.5 text-[12px] font-semibold">{out ? <span className="text-muted">Sold out</span> : isGear(o) && o.reel ? <span className="tn-text tn-next">or free for a reel</span> : <span className="text-good">Save ₹{num(o.mrp - o.price)}</span>}</div>
        </div>
      </Card>
    </Link>
  );
}

/** The ticket: what it takes off on the stub, what it's for beside it. */
export function Ticket({ c, right, off, className }: { c: Coupon; right?: ReactNode; off?: boolean; className?: string }) {
  return (
    <div className={cx("tk min-h-[92px]", off && "tk-off", className)}>
      <div className="tk-stub"><span className="v-display text-[34px] leading-none tracking-[-0.04em] tnum">{c.off}%</span><span className="mt-1 text-[12px] font-semibold text-muted">off</span></div>
      <div className="flex min-w-0 flex-1 items-center gap-3 py-3.5 pr-4 pl-5">
        <div className="min-w-0 flex-1">
          <div className="truncate text-[12px] text-muted">{c.brand}</div>
          <div className="truncate text-[16px] font-semibold">{c.title}</div>
          <div className="mt-0.5 text-[12px] text-muted tnum">up to ₹{num(c.cap)} off</div>
        </div>
        {right}
      </div>
    </div>
  );
}
export const GiftObj = ({ size, className }: { size: number; className?: string }) => <Obj obj="barter-deal" size={size} className={className} />;

/* ───────────── a coupon: what it really saves, then pay ───────────── */

/** A coupon costs money, so it shows the saving after its own price, for the bill you expect. */
export function CouponMaths({ c }: { c: Coupon }) {
  const max = Math.round((couponBest(c) * 1.6) / 50) * 50;
  const [bill, setBill] = useState(couponBest(c));
  const off = couponOff(c, bill), net = off - c.price;
  return (
    <div>
      <div className="flex items-baseline justify-between"><label htmlFor="bill" className="text-[14px] text-muted">If you spend</label><span className="text-[20px] font-semibold tnum">₹{num(bill)}</span></div>
      <input id="bill" type="range" className="rw-range" min={0} max={max} step={50} value={bill} aria-valuetext={`₹${bill}`} onChange={(e) => setBill(+e.target.value)} style={{ "--p": `calc(13px + (100% - 26px) * ${bill / max})` } as CSSProperties} />
      <div className="rounded-[18px] border border-line">
        <Line label="Coupon takes off" value={off ? `−₹${num(off)}` : "₹0"} note={bill < c.min ? `Works on bills of ₹${num(c.min)} or more` : undefined} />
        <Line label="You pay for it" value={`₹${num(c.price)}`} />
        <Line strong label={net > 0 ? "You save" : "Not worth it here"} value={net > 0 ? `₹${num(net)}` : net === 0 ? "₹0" : `−₹${num(-net)}`} />
      </div>
    </div>
  );
}

/* ───────────── pay: wallet first, the rest by UPI ───────────── */

export type PayStep = "review" | "paying" | "failed" | "done";
export function PaySheet({ o, start, hold, onClose }: { o: Offer; start?: PayStep; hold?: boolean; onClose: () => void }) {
  const d = useDemo();
  const gear = isGear(o), plan = isPlan(o);
  const on = plan ? d.owned.find((x) => x.offer === o.id && x.state === "active") : undefined;
  const [had] = useState(on?.daysLeft ?? 0); // days it had before paying
  const [step, setStep] = useState<PayStep>(start ?? "review");
  const [address, setAddress] = useState(false);
  // what was owed before paying: the balance changes under this sheet once it's done
  const [own, setOwn] = useState<Owned | null>(start === "done" ? { id: "x", offer: o.id, date: "Today", paid: o.price, state: gear ? "ordered" : plan && o.via === "number" ? "active" : "ready", code: "SOLO-MO50-4TR", daysLeft: plan ? o.days : 30, days: plan ? o.days : undefined, term: plan ? o.term : undefined, to: plan && o.via === "number" ? PHONE : undefined, saved: plan ? o.mrp - o.price : undefined } : null);
  const [wallet] = useState(() => Math.min(d.balance, o.price));
  const rest = o.price - wallet;
  useEffect(() => {
    if (step !== "paying" || hold) return;
    const t = setTimeout(() => { setOwn(buyOffer(o)); setStep("done"); }, 1400);
    return () => clearTimeout(t);
  }, [step, hold, o]);

  if (address) return <AddressSheet cta="Save address" onClose={() => setAddress(false)} onSave={(a) => { setDemo({ address: a }); setAddress(false); }} />;
  if (step === "done" && own)
    return gear ? (
      <InfoSheet title="Order placed" onClose={onClose}>
        <Won big={`₹${num(o.mrp - o.price)}`} line="saved" sub={o.title} />
        <div className="mt-5"><Timeline at={1} steps={[{ title: "Order placed", body: "Today" }, { title: "Shipped", body: "Within 24 hours" }, { title: "Delivered", body: "In 3 to 5 days" }, ...(o.cashback ? [{ title: `₹${o.cashback} cashback in your wallet`, body: "7 days after delivery" }] : [])]} /></div>
        <EarnedCard from={own.id} />
        <div className="mt-6 flex flex-col gap-3"><Link href="/rewards/mine" className="btn v-jelly w-full">See your order</Link><SoftButton block onClick={onClose}>Keep looking</SoftButton></div>
      </InfoSheet>
    ) : plan ? <PlanSheet own={own} won={o} added={had > 0} onClose={onClose} /> : <CodeSheet own={own} fresh onClose={onClose} />;

  return (
    <InfoSheet title={step === "failed" ? "The payment didn't go through" : gear ? "Check your order" : plan ? (on ? "Add more time" : "Check before you pay") : "Buy this coupon"} onClose={() => step !== "paying" && onClose()}>
      {step === "failed" && <Notice tone="bad" title="Your bank declined the UPI part" className="mb-4">Nothing was taken from your wallet. Try again, or pay another way.</Notice>}
      <div className="flex items-center gap-3.5">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={o.cover} alt="" className="size-[60px] rounded-[16px] object-cover" />
        <div className="min-w-0 flex-1"><div className="text-[13px] text-muted">{o.brand}</div><div className="text-[16px] leading-tight font-semibold">{o.kind === "coupon" ? `${o.off}% off ${o.on}` : plan ? `${o.title}, ${o.term}` : o.title}</div></div>
      </div>
      {gear && (
        <button onClick={() => setAddress(true)} className="mt-4 flex w-full items-center gap-3 rounded-[18px] border border-line px-4 py-3.5 text-left">
          <MapPin size={19} className="shrink-0" />
          <span className="min-w-0 flex-1 text-[14px] leading-snug font-semibold">{d.address ?? "Add a delivery address"}</span>
          <span className="text-[13px] font-semibold underline underline-offset-4">{d.address ? "Change" : "Add"}</span>
        </button>
      )}
      <div className="mt-3 rounded-[18px] border border-line">
        {gear && <Line label="Delivery" value="Free" />}
        {plan && o.via === "number" && <Line label="For" value={PHONE} />}
        <Line label="From your wallet" value={`₹${num(wallet)}`} note={`₹${num(d.balance - wallet)} stays in it`} />
        {rest > 0 && <Line label="The rest by UPI" value={`₹${num(rest)}`} note="Your UPI app opens to approve it" />}
        <Line strong label="Total" value={`₹${num(o.price)}`} />
      </div>
      {plan && <p className="mt-3 text-[13px] leading-[1.45] text-muted">{o.via === "number" ? "It starts right after you pay." : on ? `Your ${o.term} starts when the current one ends.` : `You can take the ₹${num(o.price)} back until you turn it on.`} It never renews by itself.</p>}
      {o.kind === "coupon" && <p className="mt-3 text-[13px] leading-[1.45] text-muted">Use it once within {o.days} days. If you don&apos;t, the ₹{o.price} comes back to your wallet.</p>}
      {gear && o.cashback && <p className="mt-3 text-[13px] leading-[1.45] text-muted">₹{o.cashback} comes back to your wallet 7 days after delivery.</p>}
      <Button block className="mt-5" aria-disabled={step === "paying"} onClick={() => step !== "paying" && (gear && !d.address ? setAddress(true) : setStep("paying"))}>
        {step === "paying" ? <><Spinner /> Paying</> : gear && !d.address ? "Add delivery address" : step === "failed" ? "Try again" : rest > 0 ? <><UpiMark size={18} /> Pay ₹{num(o.price)}</> : `Pay ₹${num(o.price)} from wallet`}
      </Button>
    </InfoSheet>
  );
}

/** Something just became yours: the one lit moment on a rewards sheet. */
function Won({ big, line, sub, obj }: { big: string; line: string; sub: string; obj?: string }) {
  return (
    <Hero live hue="sun" className="v-bloom p-5" style={{ "--aura-x": "80%", "--aura-y": "20%" } as CSSProperties}>
      <Obj obj={obj ?? "barter-deal"} size={76} className="absolute top-4 right-4" />
      <div className="v-display pt-9 text-[52px] leading-[.9] font-semibold tracking-[-0.04em] tnum">{big}</div>
      <div className="mt-2 text-[17px] font-semibold">{line}</div>
      <div className="mt-0.5 text-[14px] text-muted">{sub}</div>
    </Hero>
  );
}

/** A coupon you own: its code, and how to use it. */
export function CodeSheet({ own, fresh, onClose }: { own: Owned; fresh?: boolean; onClose: () => void }) {
  const c = offerById(own.offer) as Coupon;
  const { copied, copy } = useCopied();
  const ready = own.state === "ready";
  return (
    <InfoSheet title={fresh ? (own.gift ? "It's yours, free" : "Your coupon is ready") : `${c.off}% off ${c.on}`} onClose={onClose}>
      {fresh ? <Won big={`${c.off}%`} line={`off ${c.on}`} sub={`${c.brand}, up to ₹${num(c.cap)}`} /> : <Ticket c={c} off={!ready} className="!bg-raised" />}
      <button onClick={() => ready && copy(own.code ?? "")} disabled={!ready} className="mt-4 flex h-14 w-full items-center justify-between rounded-[18px] border border-dashed border-faint px-4">
        <span className={cx("text-[18px] font-semibold tracking-[.08em]", !ready && "text-muted line-through")}>{own.code}</span>
        {ready && <span className="flex items-center gap-2 text-[13px] font-semibold">{copied ? "Copied" : "Copy"} <SwapIcon on={copied} a={<Copy size={17} />} b={<Check size={17} />} /></span>}
      </button>
      {ready ? (
        <>
          <ul className="mt-4 flex flex-col gap-2 text-[14px] leading-[1.4] text-muted">
            <li>Enter it when you pay on <b className="text-ink">{c.site}</b></li>
            <li>Works once, on bills of ₹{num(c.min)} or more</li>
            <li>{own.daysLeft} days left.{own.paid > 0 && ` If you don't use it, ₹${own.paid} comes back to your wallet`}</li>
          </ul>
          <div className="mt-6 flex flex-col gap-3">
            {fresh ? <Link href="/rewards/mine" className="btn v-jelly w-full">See your coupons</Link>
              : <Button block onClick={() => { copy(own.code ?? ""); toast(`Code copied. Paste it on ${c.site}`); }}>Copy the code</Button>}
            {fresh ? <SoftButton block onClick={onClose}>Keep looking</SoftButton>
              : <SoftButton block onClick={() => { setOwned(own.id, { state: "used", saved: c.cap - own.paid }); onClose(); toast("Nice. Moved to past"); }}>I&apos;ve used it</SoftButton>}
          </div>
        </>
      ) : (
        <>
          <p className="mt-4 text-[14px] leading-[1.45] text-muted">{own.state === "used" ? `You used this one and saved ₹${num(own.saved ?? 0)}.` : own.paid ? `It ran out before you used it, so ₹${own.paid} went back to your wallet.` : "It ran out before you used it."}</p>
          <Link href={`/rewards/${c.id}`} className="btn v-jelly mt-6 w-full">Get another</Link>
        </>
      )}
    </InfoSheet>
  );
}

/** A plan you bought: turn it on, see how long is left, add more. `won` right after paying. */
export function PlanSheet({ own: first, won, added, taken, onClose }: { own: Owned; won?: Plan; added?: boolean; taken?: boolean; onClose: () => void }) {
  const d = useDemo();
  const own = d.owned.find((x) => x.id === first.id) ?? first;
  const p = offerById(own.offer) as Plan;
  const [email, setEmail] = useState(d.email ?? "");
  const [step, setStep] = useState<"idle" | "bad" | "taken" | "busy">(taken ? "taken" : "idle");
  useEffect(() => {
    if (step !== "busy") return;
    const t = setTimeout(() => setOwned(own.id, { state: "active", to: email }), 1300);
    return () => clearTimeout(t);
  }, [step, own.id, email]);
  const left = own.daysLeft ?? 0;
  if (own.state === "ready")
    return (
      <InfoSheet title={won ? "Paid. Now turn it on" : `Turn on ${p.title}`} onClose={() => step !== "busy" && onClose()}>
        <div className="flex items-center gap-3.5"><Mark o={p} size={52} /><div className="min-w-0 flex-1"><div className="text-[16px] font-semibold">{p.title}, {own.term}</div><div className="mt-0.5 text-[13px] text-muted">The {own.term} starts when you turn it on</div></div></div>
        <Field className="mt-5" label={`Email you use on ${p.brand}`} type="email" inputMode="email" autoComplete="email" placeholder="you@example.com" value={email} onChange={(e) => { setEmail(e.target.value); setStep("idle"); }}
          error={step === "bad" ? "Enter a full email, like you@example.com" : step === "taken" && `This ${p.brand} account already has a paid plan. Use another one, or ${own.paid ? "take your money back" : "use it later"}.`} help="No account yet? We'll make one with this email." />
        <div className="mt-6 flex flex-col gap-3">
          <Button block aria-disabled={step === "busy"} onClick={() => step !== "busy" && setStep(/^\S+@\S+\.\S{2,}$/.test(email.trim()) ? "busy" : "bad")}>{step === "busy" ? <><Spinner /> Turning it on</> : "Turn it on"}</Button>
          {step !== "busy" && own.paid > 0 && <SoftButton block onClick={() => { refundOffer(own, "cancelled"); onClose(); toast(`₹${num(own.paid)} is back in your wallet`); }}>Take my ₹{num(own.paid)} back</SoftButton>}
        </div>
      </InfoSheet>
    );
  const on = own.state === "active";
  const site = p.site && <a href={`https://${p.site}`} target="_blank" rel="noopener noreferrer" className="btn-soft v-soft w-full">Open {p.brand}</a>;
  return (
    <InfoSheet title={won ? (added ? `${won.term} added` : p.via === "number" ? "Recharge done" : `${p.title} is on`) : p.title} onClose={onClose}>
      {won ? <Won big={`₹${num(won.mrp - won.price)}`} line="saved" sub={`${p.title}, ${won.term}`} /> : <div className="flex items-center gap-3.5"><Mark o={p} size={52} /><div><div className="text-[13px] text-muted">{p.brand}, {own.date}</div><div className="text-[18px] font-semibold tnum">{own.gift ? "Free" : `₹${num(own.paid)}`} <span className="text-[14px] font-normal text-muted">for {own.term}</span></div></div></div>}
      {on ? (
        <div className="mt-4 rounded-[18px] border border-line">
          <div className="px-4 pt-4 pb-3.5"><div className="flex justify-between text-[14px]"><span className="text-muted">Time left</span><span className="font-semibold tnum">{left} days</span></div><Progress value={(left / (own.days ?? left)) * 100} hue={left <= 3 ? "orange" : "lime"} height={6} className="mt-2.5" /></div>
          {own.to && <Line label={p.via === "number" ? "On number" : "On account"} value={own.to} />}
          <Line label="Renews by itself" value="No" />
        </div>
      ) : <Notice tone="muted" title={own.state === "ended" ? "Your plan ended" : OWNED_LABEL[own.state]} className="mt-5">{own.state === "ended" ? "You weren't charged again. Get it back any time at the Solo price." : `₹${num(own.paid)} is in your Solo wallet.`}</Notice>}
      {won && <EarnedCard from={own.id} />}
      <div className="mt-6 flex flex-col gap-3">
        {won ? <><Link href="/rewards/mine" className="btn v-jelly w-full">See what you have</Link>{site || <SoftButton block onClick={onClose}>Keep looking</SoftButton>}</>
          : <><Link href={`/rewards/${p.id}`} className="btn v-jelly w-full">{on ? "Add more time" : "Get it again"}</Link>{on && site}</>}
      </div>
    </InfoSheet>
  );
}

/** Help you picked for a milestone: what it's doing for you now. */
export function PerkSheet({ own, fresh, onClose }: { own: Owned; fresh?: boolean; onClose: () => void }) {
  const p = offerById(own.offer) as Perk;
  const { boosts } = useDemo();
  if (own.state === "notes")
    return (
      <InfoSheet title="Your profile notes" onClose={onClose}>
        <div className="rounded-[18px] border border-line px-4 py-4"><div className="text-[13px] text-muted">A fair price for one reel</div><div className="v-display mt-1.5 text-[28px] leading-tight tnum">{REVIEW.charge}</div></div>
        <h3 className="mt-6 mb-4 text-[15px] font-semibold">Three things to fix</h3>
        <StepList steps={REVIEW.notes} />
        <Link href="/pitch" className="btn v-jelly mt-6 w-full">Pitch to a brand</Link>
      </InfoSheet>
    );
  const [big, line, cta, href] = p.id === "perk-boost" ? [`${boosts}`, boosts === 1 ? "boost ready to use" : "boosts ready to use", "Use one", "/profile/boosts"] : p.id === "perk-early" ? [`${own.daysLeft}`, "days of early access", "See what's open early", "/challenges"] : ["2", "days until your notes arrive", "", ""];
  return (
    <InfoSheet title={fresh ? "It's yours, free" : p.title} onClose={onClose}>
      <Won big={big} line={line} sub={p.what} obj={p.obj} />
      <p className="mt-4 text-[14px] leading-[1.45] text-muted">{p.id === "perk-review" ? "We'll look at your last 30 reels and your bio. You don't need to send anything." : p.more}</p>
      <div className="mt-6 flex flex-col gap-3">
        {cta ? <Link href={href} className="btn v-jelly w-full">{cta}</Link> : <Button block onClick={onClose}>Done</Button>}
        {cta && fresh && <SoftButton block onClick={onClose}>Keep looking</SoftButton>}
      </div>
    </InfoSheet>
  );
}

/** Whatever you own, in the sheet that fits it. */
export function OwnedSheet({ own, fresh, taken, onClose }: { own: Owned; fresh?: boolean; taken?: boolean; onClose: () => void }) {
  const o = offerById(own.offer);
  return isGear(o) ? <OrderSheet own={own} onClose={onClose} /> : isPlan(o) ? <PlanSheet own={own} taken={taken} onClose={onClose} /> : isPerk(o) ? <PerkSheet own={own} fresh={fresh} onClose={onClose} /> : <CodeSheet own={own} fresh={fresh} onClose={onClose} />;
}

/** An order: where it is, and the way out. */
export function OrderSheet({ own, onClose }: { own: Owned; onClose: () => void }) {
  const o = offerById(own.offer) as Gear;
  const [sure, setSure] = useState(false);
  const back = own.state === "cancelled" || own.state === "returned";
  const at = own.state === "ordered" ? 1 : own.state === "shipped" ? 2 : own.cashback === "waiting" ? 3 : 9;
  const word = own.state === "ordered" ? "cancelled" : "returned";
  return (
    <InfoSheet title={sure ? (word === "cancelled" ? "Cancel this order?" : "Return it?") : o.title} onClose={onClose}>
      {sure ? (
        <>
          <p className="text-[15px] leading-[1.45] text-muted">₹{num(own.paid)} goes back to your Solo wallet{word === "returned" ? " once the courier picks it up" : " right away"}.{own.cashback === "waiting" && " You won't get the cashback."}</p>
          <div className="mt-6 flex flex-col gap-3">
            <Button block onClick={() => { refundOffer(own, word); onClose(); toast(`₹${num(own.paid)} is back in your wallet`); }}>{word === "cancelled" ? "Cancel order" : "Return it"}</Button>
            <SoftButton block onClick={() => setSure(false)}>Keep it</SoftButton>
          </div>
        </>
      ) : (
        <>
          <div className="flex items-center gap-3.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={o.cover} alt="" className={cx("size-[60px] rounded-[16px] object-cover", back && "opacity-60 saturate-0")} />
            <div><div className="text-[13px] text-muted">{o.brand}, {own.date}</div><div className="text-[18px] font-semibold tnum">₹{num(own.paid)}</div></div>
          </div>
          {back ? <Notice tone="muted" title={OWNED_LABEL[own.state]} className="mt-5">₹{num(own.paid)} is in your Solo wallet.</Notice> : (
            <div className="mt-6"><Timeline at={at} steps={[{ title: "Order placed", body: own.date }, { title: "Shipped", body: own.state === "ordered" ? "Within 24 hours" : undefined }, { title: "Delivered", body: own.state === "shipped" ? "In 2 to 4 days" : undefined }, ...(o.cashback ? [{ title: `₹${o.cashback} cashback in your wallet`, body: own.cashback === "waiting" ? "7 days after delivery" : undefined }] : [])]} /></div>
          )}
          <div className="mt-6 flex flex-col gap-3">
            {back ? <Link href={`/rewards/${o.id}`} className="btn v-jelly w-full">Buy it again</Link> : <Link href="/help" className="btn-soft v-soft w-full">Get help</Link>}
            {own.state === "ordered" && <SoftButton block className="text-bad" onClick={() => setSure(true)}>Cancel order</SoftButton>}
            {own.state === "delivered" && own.cashback !== "credited" && <SoftButton block onClick={() => setSure(true)}>Return it</SoftButton>}
          </div>
        </>
      )}
    </InfoSheet>
  );
}

const OWN_TONE: Record<Owned["state"], Tone> = { ready: "next", used: "muted", expired: "muted", ordered: "warn", shipped: "warn", delivered: "good", cancelled: "muted", returned: "muted", active: "good", ended: "muted", reviewing: "warn", notes: "next" };
export function OwnedStatus({ own }: { own: Owned }) {
  const left = own.daysLeft ?? 99, soon = (own.state === "ready" && !own.term && left <= 3) || (own.state === "active" && left <= 3);
  return <Status tone={soon ? "bad" : OWN_TONE[own.state]}>{
    own.state === "ready" ? (own.term ? "Turn it on" : `${left} days left`)
    : own.state === "active" ? (soon ? `Ends in ${left} days` : `On, ${left} days left`)
    : own.cashback === "waiting" && own.state === "delivered" ? "Delivered, cashback coming" : OWNED_LABEL[own.state]}</Status>;
}

/** Choosing instead of scratching, for places that don't allow prizes by chance (components/scratch.tsx). */
export function GiftSheet({ why, onClose, onPick }: { why: string; onClose: () => void; onPick: (offer: string) => void }) {
  const [pick, setPick] = useState(PERKS[0].id);
  return (
    <InfoSheet title="Pick one, it's free" onClose={onClose}>
      <p className="text-[14px] leading-[1.45] text-muted">{why}. Choose what you&apos;d like.</p>
      <div className="mt-4 divide-y divide-line rounded-[20px] border border-line" role="radiogroup" aria-label="Free rewards">
        {[...PERKS, COUPONS[0]].map((o) => {
          const on = o.id === pick;
          return (
            <button key={o.id} role="radio" aria-checked={on} onClick={() => setPick(o.id)} className="flex min-h-[72px] w-full items-center gap-3.5 px-4 py-3 text-left">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {isPerk(o) ? <Obj obj={o.obj} size={38} /> : <img src={o.cover} alt="" className="size-[38px] rounded-[11px] object-cover" />}
              <span className="min-w-0 flex-1"><span className="block text-[15px] font-semibold">{isPerk(o) ? o.title : `${o.off}% off ${o.on}`}</span><span className="mt-0.5 block text-[13px] leading-snug text-muted">{isPerk(o) ? o.what : `Up to ₹${num(o.cap)} off, once`}</span></span>
              <span className={cx("grid size-6 shrink-0 place-items-center rounded-full", on ? "bg-ink text-bg" : "shadow-[inset_0_0_0_1.5px_var(--faint)]")}>{on && <Check size={14} strokeWidth={3} />}</span>
            </button>
          );
        })}
      </div>
      <Button block className="mt-5" onClick={() => onPick(pick)}>Take this one</Button>
    </InfoSheet>
  );
}
