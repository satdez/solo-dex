"use client";

import Link from "next/link";
import type { CSSProperties } from "react";
import { Obj, Page, Row, Rows } from "@/components/flow";
import { StepList } from "@/components/kit";
import { Hero, SectionTitle } from "@/components/ui";
import { num } from "@/lib/data";
import { useChallenges, useDemo } from "@/lib/demo";

/** Cash boosts: what's ready, what's running, where to use the next one. A boost goes on a challenge, before you post. */
export default function Boosts() {
  const { boosts, boostHours } = useDemo();
  const all = useChallenges();
  const on = all.filter((c) => c.boosted && !["locked", "full", "ended", "missed", "credited", "rejected", "removed"].includes(c.stage));
  const can = all.filter((c) => c.stage === "open" && !c.boosted);
  return (
    <Page title="Cash boosts">
      <div className="px-5 pt-3">
        <Hero className="p-5" style={{ "--aura-x": "82%", "--aura-y": "20%" } as CSSProperties}>
          <Obj obj="boost" size={84} className="absolute top-4 right-4" />
          <div className="v-display text-[72px] leading-[.85] font-semibold tracking-[-0.05em] tnum">{boosts}</div>
          <div className="mt-4 text-[17px] font-semibold">{boosts ? "ready to use" : "left right now"}</div>
          <p className="mt-1 max-w-[270px] text-[14px] leading-[1.45] text-muted">{boosts ? "Each one lifts every milestone of a challenge by 25%." : "Refer a creator. When they post, you get one."}</p>
          {!boosts && <Link href="/profile/refer" className="btn v-jelly mt-5 w-full">Refer a creator</Link>}
        </Hero>
      </div>
      {on.length > 0 && (
        <div className="px-5 pt-7"><Rows label="Running now">{on.map((c) => <Row key={c.id} title={c.title} body={boostHours ? `${boostHours}h left to send your draft` : "On until you post"} value={`up to ₹${num(c.maxPayout)}`} href={`/campaign/${c.id}`} />)}</Rows></div>
      )}
      {boosts > 0 && can.length > 0 && (
        <div className="px-5 pt-7"><Rows label="Use one on">{can.slice(0, 4).map((c) => <Row key={c.id} title={c.title} body={`₹${num(c.maxPayout)} becomes ₹${num(Math.round(c.maxPayout * 1.25))}`} href={`/campaign/${c.id}`} />)}</Rows></div>
      )}
      <SectionTitle>How boosts work</SectionTitle>
      <div className="px-5">
        <StepList steps={[
          { title: "Put one on a challenge", body: "Open a challenge you haven't started and tap Boost." },
          { title: "Send your draft within 48 hours", body: "After that the boost is used up." },
          { title: "Get 25% more", body: "Every milestone you reach on that challenge pays 25% more." },
        ]} />
      </div>
    </Page>
  );
}
