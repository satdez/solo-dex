"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Empty, Obj, Page } from "@/components/flow";
import { AnimatePresence } from "@/components/kit";
import { Mark, OwnedSheet, OwnedStatus, Ticket } from "@/components/rewards";
import { Card, SectionTitle } from "@/components/ui";
import { num } from "@/lib/data";
import { useDemo, useSceneUi } from "@/lib/demo";
import { isGear, isPerk, isPlan, offerById, type Owned } from "@/lib/rewards";

const LIVE: Owned["state"][] = ["ready", "ordered", "shipped", "active", "reviewing", "notes"];
const isLive = (o: Owned) => LIVE.includes(o.state) || (o.state === "delivered" && o.cashback === "waiting");

/** Your plans, coupons, orders and picks: what's active first, then the past. */
export default function Mine() {
  const ui = useSceneUi<{ item: string; taken: boolean }>();
  const { owned } = useDemo();
  const [open, setOpen] = useState<string | null>(ui.item ?? null);
  // "Turn it on" on a plan's page lands here with it open
  useEffect(() => { const id = new URLSearchParams(window.location.search).get("open"); if (id) setOpen(id); }, []);
  const own = owned.find((o) => o.id === open);
  const row = (o: Owned) => {
    const offer = offerById(o.offer);
    return (
      <button key={o.id} onClick={() => setOpen(o.id)} className="w-full text-left">
        {offer.kind !== "coupon" ? (
          <Card className="flex items-center gap-3.5 p-3.5">
            {isPlan(offer) ? <span className="grid size-[64px] place-items-center"><Mark o={offer} size={52} /></span> : isPerk(offer) ? <span className="grid size-[64px] place-items-center"><Obj obj={offer.obj} size={52} /></span>
              // eslint-disable-next-line @next/next/no-img-element
              : <img src={offer.cover} alt="" className="size-[64px] rounded-[16px] object-cover" />}
            <span className="min-w-0 flex-1"><span className="block truncate text-[15px] font-semibold">{offer.title}</span><span className="mt-0.5 block text-[13px] text-muted">{isPerk(offer) ? "Free pick" : isGear(offer) ? offer.brand : `${offer.brand}, ${o.term}`}</span><span className="mt-1 block"><OwnedStatus own={o} /></span></span>
            <span className="text-[15px] font-semibold tnum">{o.gift ? "Free" : `₹${num(o.paid)}`}</span>
          </Card>
        ) : <Ticket c={offer} off={o.state !== "ready"} right={<OwnedStatus own={o} />} />}
      </button>
    );
  };
  const live = owned.filter(isLive), past = owned.filter((o) => !isLive(o));
  return (
    <>
      <Page title="What you have">
        {owned.length === 0 && <Empty obj="barter-deal" title="Nothing here yet" body="Plans, coupons and gear you buy show up here." action={<Link href="/rewards" className="btn v-jelly btn-sm">See rewards</Link>} />}
        {live.length > 0 && <div className="flex flex-col gap-3 px-5 pt-4">{live.map(row)}</div>}
        {past.length > 0 && <><SectionTitle>Past</SectionTitle><div className="flex flex-col gap-3 px-5">{past.map(row)}</div></>}
      </Page>
      <AnimatePresence>
        {own && <OwnedSheet key={own.id} own={own} taken={ui.taken && own.id === ui.item} onClose={() => setOpen(null)} />}
      </AnimatePresence>
    </>
  );
}
