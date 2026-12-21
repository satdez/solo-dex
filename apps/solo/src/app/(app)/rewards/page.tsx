"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "@/components/icons";
import { Scroll, TopBar } from "@/components/chrome";
import { AnimatePresence } from "@/components/kit";
import { Rail } from "@/components/rail";
import { GearCard, GrowRows, Mark, PerkInfo, PlanRows, Ticket, per } from "@/components/rewards";
import { RewardRoom } from "@/components/reward-room";
import { useScratch } from "@/components/scratch";
import { Card, Chip, SectionTitle } from "@/components/ui";
import { num } from "@/lib/data";
import { useIconSrc } from "@/lib/neon-icon";
import { useDemo, usePriced, useSceneUi } from "@/lib/demo";
import { COUPONS, GEAR, PLANS, type Perk } from "@/lib/rewards";

type Show = "all" | "apps" | "grow" | "gear" | "coupons" | "reel";

/** What your wallet buys. Scratch cards (what Solo gives you) come first, then what to buy: what a reel needs every month, gear, treats. */
export default function Rewards() {
  const ui = useSceneUi<{ show: Show; card: string; start: "sealed" | "half" | "done" }>();
  const d = useDemo();
  const icon = useIconSrc();
  const [show, setShow] = useState<Show>(ui.show ?? "all");
  const scratch = useScratch({ card: ui.card, start: ui.start });
  const [perk, setPerk] = useState<Perk | null>(null);
  // "See all" further down picks a chip that may be off to the side
  const chips = useRef<HTMLDivElement>(null);
  useEffect(() => { const row = chips.current, on = row?.querySelector<HTMLElement>('[aria-pressed="true"]'); if (row && on) row.scrollTo({ left: on.offsetLeft - (row.clientWidth - on.offsetWidth) / 2, behavior: "smooth" }); }, [show]);
  // the list below the chips changes, so bring its start into view
  const toList = () => requestAnimationFrame(() => chips.current?.scrollIntoView({ block: "start" }));
  const seeAll = (v: Show) => { setShow(v); toList(); };
  useEffect(() => { if (ui.show) toList(); }, [ui.show]);
  const live = d.owned.filter((o) => ["ready", "ordered", "shipped", "notes"].includes(o.state)).length;
  const top = usePriced()(PLANS[0]);
  const gear = show === "reel" ? GEAR.filter((g) => g.reel) : GEAR;
  return (
    <>
      <Scroll bottom={48}>
        {/* the first half is the reward room, from the very top of the screen; the store is the sheet below it */}
        <div className="relative">
          <div className="rr-topbar"><TopBar title="Rewards" right={
            <Link href="/rewards/mine" aria-label={`What you have, ${live} to look at`} className="relative grid size-10 place-items-center rounded-full">{/* eslint-disable-next-line @next/next/no-img-element */}<img src={icon("barter-deal")} alt="" width={32} height={32} draggable={false} />{live > 0 && <span className="absolute top-0 -right-0.5 grid h-[17px] min-w-[17px] place-items-center rounded-full bg-white px-1 text-[11px] font-semibold text-[#0c0c0d] tnum">{live}</span>}</Link>
          } /></div>
          <RewardRoom top onChoose={scratch.open} onHow={scratch.how} />
        </div>
        <div className="rr-lid-b">
        <SectionTitle>Spend your wallet</SectionTitle>
        <Rail rail={chips} className="relative gap-2 pb-4" style={{ scrollMarginTop: 120 }}>
          {([["all", "All"], ["apps", "Apps and data"], ["grow", "Grow"], ["gear", "Gear"], ["coupons", "Treats"], ["reel", "Free for a reel"]] as const).map(([v, l]) => <Chip key={v} on={show === v} onClick={() => setShow(v)} className="shrink-0">{l}</Chip>)}
        </Rail>

        <div key={show} className="v-fade relative">
          {show === "all" && (
            <div className="flex flex-col gap-3 px-5">
              {/* the week's pick, at full width */}
              <Link href={`/rewards/${top.id}`}>
                <Card className="card-rim overflow-hidden">
                  <div className="relative">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={top.cover} alt="" className="h-[190px] w-full object-cover" />
                    <span className="absolute bottom-4 left-4"><Mark o={top} size={56} /></span>
                  </div>
                  <div className="flex items-end gap-3 p-4">
                    <div className="min-w-0 flex-1"><div className="text-[13px] text-muted">{top.use}</div><div className="mt-0.5 text-[17px] leading-tight font-semibold">{top.title}</div><div className="mt-1.5 text-[13px] font-semibold text-good tnum">Save ₹{num(top.mrp - top.price)} {per(top)}</div></div>
                    <div className="text-right"><div className="text-[13px] text-muted line-through tnum">₹{num(top.mrp)}</div><div className="v-display text-[26px] leading-tight tnum">₹{num(top.price)}</div></div>
                  </div>
                </Card>
              </Link>
            </div>
          )}
          {(show === "all" || show === "apps") && (
            <div className={show === "all" ? "px-5 pt-3" : "px-5"}>
              <PlanRows plans={show === "all" ? PLANS.slice(1) : PLANS} />
            </div>
          )}
          {(show === "all" || show === "grow") && (
            <>
              {show === "all" && <SectionTitle>Grow on Solo</SectionTitle>}
              <div className="px-5">
                {show === "grow" && <p className="pb-4 text-[14px] leading-[1.45] text-muted">Free, only in scratch cards.</p>}
                <GrowRows onOpen={setPerk} />
              </div>
            </>
          )}
          {show === "all" && (
            <>
              <SectionTitle seeAll={{ label: "See all gear", onClick: () => seeAll("gear") }}>Gear</SectionTitle>
              <Rail className="gap-3">{GEAR.slice(0, 4).map((o) => <GearCard key={o.id} o={o} rail />)}</Rail>
            </>
          )}
          {(show === "all" || show === "coupons") && (
            <>
              {show === "all" && <SectionTitle seeAll={{ label: "See all treats", onClick: () => seeAll("coupons") }}>Treats</SectionTitle>}
              <div className="flex flex-col gap-3 px-5">
                {(show === "all" ? COUPONS.slice(0, 2) : COUPONS).map((c) => <Link key={c.id} href={`/rewards/${c.id}`}><Ticket c={c} right={<span className="text-right"><span className="block text-[12px] text-muted">Get it for</span><span className="block text-[17px] font-semibold tnum">₹{num(c.price)}</span></span>} /></Link>)}
              </div>
            </>
          )}
          {(show === "gear" || show === "reel") && (
            <>
              {show === "reel" && <p className="px-5 pb-4 text-[14px] leading-[1.45] text-muted">Make a reel, keep it.</p>}
              <div className="grid grid-cols-2 gap-3 px-5">{gear.map((o) => <GearCard key={o.id} o={o} />)}</div>
              {show === "reel" && <div className="px-5 pt-4"><Link href="/pitch" className="btn-soft v-soft w-full">Pitch to another brand <ArrowUpRight size={18} /></Link></div>}
            </>
          )}
        </div>
        </div>
      </Scroll>
      <AnimatePresence>
        {perk && <PerkInfo key="perk" p={perk} onClose={() => setPerk(null)} onScratch={() => { setPerk(null); scratch.open(); }} />}
      </AnimatePresence>
      {scratch.overlay}
    </>
  );
}
