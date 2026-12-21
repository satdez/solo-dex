"use client";

import { useState } from "react";
import { Gift, LayoutGrid, Megaphone, Zap } from "@/components/icons";
import "@/app/pitch-band.css";
import "@/app/submissions.css";
import { Page } from "@/components/flow";
import { Rail } from "@/components/rail";
import { PitchCard } from "@/components/pitch-card";
import { cx } from "@/components/ui";
import { PITCH_BRANDS } from "@/lib/data";

const FILTERS = [
  { label: "All", icon: LayoutGrid, tone: "fchip-all", type: null },
  { label: "Paid", icon: Zap, tone: "fchip-paid", type: "Paid collab" },
  { label: "Barter", icon: Gift, tone: "fchip-barter", type: "Barter deal" },
  { label: "Open", icon: Megaphone, tone: "fchip-open", type: "Open collab" },
];

/** Every brand taking pitches. */
export default function Pitch() {
  const [f, setF] = useState(0);
  return (
    <Page title="Pitch to brands">
      <div className="pb-page-glow" aria-hidden />
      <div className="relative">
      <p className="px-5 pt-2 text-[15px] leading-[1.45] text-muted">Tell a brand what you&apos;d make and what you charge.</p>
      <Rail className="gap-2 pt-5">
        {FILTERS.map((x, i) => <button key={x.label} aria-pressed={f === i} onClick={() => setF(i)} className={cx("fchip", x.tone)}><x.icon size={14} strokeWidth={2.2} /> {x.label}</button>)}
      </Rail>
      <div key={f} className="v-fade flex flex-col gap-3 px-5 pt-5">
        {PITCH_BRANDS.filter((b) => !FILTERS[f].type || b.type === FILTERS[f].type).map((b) => <PitchCard key={b.id} b={b} />)}
      </div>
      </div>
    </Page>
  );
}
