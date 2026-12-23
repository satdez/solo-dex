"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { ArrowRight, ArrowUpRight, Check } from "@/components/icons";
import { TopBar } from "@/components/chrome";
import { Notice, Obj, Page } from "@/components/flow";
import { AnimatePresence } from "@/components/kit";
import { CouponMaths, Mark, PaySheet, per, type PayStep } from "@/components/rewards";
import { Button, Card, SectionTitle } from "@/components/ui";
import { num } from "@/lib/data";
import { useDemo, usePriced, useSceneUi } from "@/lib/demo";
import { PLANS, isGear, isPerk, isPlan, offerById, planAt } from "@/lib/rewards";

/** One offer: a plan, a product or a coupon, and the way to pay for it. */
export default function OfferPage() {
  const { id } = useParams<{ id: string }>();
  const ui = useSceneUi<{ step: PayStep; hold: boolean; term: number }>();
  const [term, setTerm] = useState(ui.term ?? 0);
  const found = offerById(id);
  const priced = usePriced();
  const listed = isPerk(found) ? PLANS[0] : found; // perks are never sold, so they have no page
  const base = priced(listed);
  const deal = base.price < listed.price && (!isPlan(base) || term === 0); // a silver card opened for this
  const o = isPlan(base) ? planAt(base, term) : base;
  const d = useDemo();
  const [pay, setPay] = useState<PayStep | null>(ui.step ?? null);
  const gear = isGear(o), plan = isPlan(o);
  const on = plan ? d.owned.find((x) => x.offer === o.id && x.state === "active") : undefined;
  const waiting = plan ? d.owned.find((x) => x.offer === o.id && x.state === "ready") : undefined;
  const out = d.soldOut.includes(o.id);
  const locked = d.kyc !== "verified";
  const short = o.price - d.balance;
  const foot = out ? <Link href="/rewards" className="btn-soft v-soft w-full">See other rewards <ArrowUpRight size={18} /></Link>
    : d.kyc === "review" ? <Button block aria-disabled>Verifying your details</Button>
    : locked ? <Link href="/payout/kyc" className="btn v-jelly w-full">Verify to buy</Link>
    : waiting ? <Link href={`/rewards/mine?open=${waiting.id}`} className="btn v-jelly w-full">Turn it on</Link>
    : <Button block onClick={() => setPay("review")}>{gear ? "Buy" : on && plan ? `Add ${o.term}` : "Get it"} for ₹{num(o.price)} <ArrowRight size={18} /></Button>;
  return (
    <>
      <Page bar={false} foot={foot}>
        <div className="cover cmp-cover relative h-[340px] overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={o.cover} alt="" className={`size-full object-cover ${out ? "saturate-0" : ""}`} />
          <div className="absolute inset-0 bg-gradient-to-b from-black/55 via-transparent to-black/85" />
          <TopBar overlay pinTitle={o.title} />
          <div className="absolute inset-x-5 bottom-5 text-white">
            {o.kind !== "coupon" ? (
              <>
                <div className="text-[13px] font-semibold text-white/80">{deal ? "Your price, from your silver card" : "Price on Solo"}</div>
                <div className="mt-1 flex items-baseline gap-3"><span className="v-display text-[40px] leading-none tnum">₹{num(o.price)}</span><span className="text-[17px] text-white/75 line-through tnum">₹{num(o.mrp)}</span>{plan && <span className="text-[15px] font-semibold text-white/85">{per(o)}</span>}</div>
              </>
            ) : (
              <><span className="v-display text-[52px] leading-[.9] tnum">{o.off}% off</span><div className="mt-2 text-[15px] font-semibold text-white/85">on {o.on}, up to ₹{num(o.cap)}</div></>
            )}
          </div>
        </div>
        <div className="px-5 pt-5">
          <div className="flex items-center gap-2">
            {plan ? <Mark o={o} size={30} /> : null}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {o.logo && !plan && <img src={o.logo} alt="" className="size-6 logo-disc rounded-full bg-white object-contain p-[3px]" />}
            <span className="text-[13px] font-semibold text-muted">{o.brand}</span>
          </div>
          <h1 className="mt-2 text-[23px] leading-[1.18] font-semibold tracking-[-0.02em]">{o.title}</h1>
          {plan && <p className="mt-1.5 text-[15px] text-muted">{o.use}</p>}
          <div className="mt-5 flex flex-col gap-3 empty:hidden">
            {out && <Notice tone="muted" title="Sold out">New stock usually arrives in a week.</Notice>}
            {!out && locked && <Notice tone={d.kyc === "review" ? "warn" : "next"} title={d.kyc === "review" ? "We're checking your PAN" : "Verify once to spend"}>{d.kyc === "review" ? "You can buy this as soon as it's done, usually under an hour." : "The same 2-minute KYC you need to withdraw."}</Notice>}
            {on && <Notice tone="good" title={`It's on, ${on.daysLeft} days left`}>Anything you add starts after that.</Notice>}
            {waiting && <Notice tone="next" title="You've paid for this">Turn it on to start your {waiting.term}.</Notice>}
            {!out && !locked && !waiting && short > 0 && <Notice tone="next" title={d.balance > 0 ? `Your wallet covers ₹${num(d.balance)}` : "Your wallet is empty"}>{d.balance > 0 ? `Pay the other ₹${num(short)} by UPI. The price stays the same.` : "You can still get this price. Pay by UPI."}</Notice>}
          </div>
        </div>
        {plan ? (
          <>
            <div className="grid grid-cols-2 gap-3 px-5 pt-3" role="radiogroup" aria-label="How long">
              {o.terms.map((t, i) => (
                <button key={t.label} role="radio" aria-checked={i === term} onClick={() => setTerm(i)} className={`rw-term ${i === term ? "is-on" : ""}`}>
                  <span className="text-[14px] font-semibold">{t.label}</span>
                  <span className="mt-2 text-[20px] font-semibold tnum">₹{num(t.price)}</span>
                  <span className="mt-0.5 text-[13px] font-semibold text-good tnum">Save ₹{num(t.mrp - t.price)}</span>
                </button>
              ))}
            </div>
            <SectionTitle>What you get</SectionTitle>
            <ul className="flex flex-col gap-3 px-5 text-[15px]">{o.points.map((p) => <li key={p} className="flex gap-3"><Check size={18} className="mt-0.5 shrink-0" />{p}</li>)}</ul>
            <SectionTitle>How it works</SectionTitle>
            <ul className="flex flex-col gap-3 px-5 text-[15px]">{(o.via === "number" ? ["Goes to the number you signed up with", "Starts right after you pay", "Never renews by itself"] : [`Works with the ${o.brand} account you already have`, "Starts when you turn it on, not when you pay", "Money back until then", "Never renews by itself"]).map((p) => <li key={p} className="flex gap-3"><Check size={18} className="mt-0.5 shrink-0" />{p}</li>)}</ul>
          </>
        ) : gear ? (
          <>
            <div className="px-5 pt-3">
              <Card className="flex items-center gap-3.5 p-4">
                <Obj obj="cash-coin" size={40} />
                <span className="flex-1"><span className="block text-[15px] font-semibold">You save ₹{num(o.mrp - o.price + (o.cashback ?? 0))}</span><span className="mt-0.5 block text-[13px] leading-snug text-muted">{o.cashback ? `₹${num(o.mrp - o.price)} off now, ₹${o.cashback} cashback after delivery` : "Only when you pay on Solo"}</span></span>
              </Card>
              {o.reel && !out && (
                <Link href={`/pitch/${o.reel}`} className="mt-3 block">
                  <Card className="flex items-center gap-3.5 p-4"><Obj obj="barter-deal" size={40} /><span className="flex-1"><span className="block text-[15px] font-semibold">Or get it free for a reel</span><span className="mt-0.5 block text-[13px] text-muted">Pitch {o.brand} a barter deal</span></span><ArrowRight size={19} /></Card>
                </Link>
              )}
            </div>
            <SectionTitle>What you get</SectionTitle>
            <ul className="flex flex-col gap-3 px-5 text-[15px]">{[...o.points, "Free delivery in 3 to 5 days", "7-day returns, money back to your wallet"].map((p) => <li key={p} className="flex gap-3"><Check size={18} className="mt-0.5 shrink-0" />{p}</li>)}</ul>
          </>
        ) : (
          <>
            <SectionTitle>What you&apos;ll save</SectionTitle>
            <div className="px-5"><CouponMaths c={o} /></div>
            <SectionTitle>How it works</SectionTitle>
            <ul className="flex flex-col gap-3 px-5 text-[15px]">{["You get a code as soon as you pay", `Use it once on ${o.site}, within ${o.days} days`, `Don't use it and your ₹${o.price} comes back`].map((p) => <li key={p} className="flex gap-3"><Check size={18} className="mt-0.5 shrink-0" />{p}</li>)}</ul>
          </>
        )}
      </Page>
      <AnimatePresence>{pay && <PaySheet key="pay" o={o} start={pay} hold={ui.hold} onClose={() => setPay(null)} />}</AnimatePresence>
    </>
  );
}
