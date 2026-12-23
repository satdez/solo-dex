"use client";

import { useRef, useState } from "react";
import { RotateCcw } from "@/components/icons";
import { Scroll, TopBar } from "@/components/chrome";
import { toast } from "@/components/kit";
import { useScratch } from "@/components/scratch";
import { useSealed } from "@/components/reward-room";
import { Segmented } from "@/components/b/b-ui";
import { CardSection } from "@/components/b/card-show";
import { CARD_STYLES, setCardStyle, useCardStyle, type CardStyle } from "@/lib/card-style";
import { getDemo, setDemo } from "@/lib/demo";

/** Compare the ways to present the scratch cards: the same live cards in each. For choosing one, not part of the app's flows. */
export default function Looks() {
  const scratch = useScratch();
  const sealed = useSealed();
  const home = useCardStyle();
  const [pick, setPick] = useState<CardStyle | null>(null);
  const style = pick ?? home;
  // what the cards were before you scratched any here, so Reset can seal them again
  const [before] = useState(getDemo);
  const [round, setRound] = useState(0);
  const top = useRef<HTMLDivElement>(null);
  return (
    <>
      <Scroll bottom={48}>
        <div ref={top}>
          <TopBar title="Card styles" right={
            <button onClick={() => { setDemo(before); setRound((r) => r + 1); toast("Cards sealed again"); }} aria-label="Seal the cards again" className="grid size-10 place-items-center rounded-full"><RotateCcw size={20} /></button>
          } />
        </div>
        <div className="px-5 pt-3">
          <Segmented className="b-seg-full b-seg-tight" value={style} onChange={setPick} options={CARD_STYLES} />
        </div>
        <CardSection key={`${style}${round}`} style={style} onChoose={scratch.open} onHow={scratch.how}
          title={<span className="b-h2">{sealed ? `${sealed} card${sealed > 1 ? "s" : ""} to scratch` : "Your rewards"}</span>} />
        <div className="px-5 pt-8">
          <button disabled={home === style} onClick={() => { setCardStyle(style); toast("Home now shows this one"); }} className="btn v-jelly w-full disabled:opacity-50">
            {home === style ? "On Home now" : "Use on Home"}
          </button>
        </div>
      </Scroll>
      {scratch.overlay}
    </>
  );
}
