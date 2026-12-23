"use client";

import { backTo, swapTo } from "@/lib/nav";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, Minus, Plus } from "@/components/icons";
import { Field, Outcome, Page, Timeline } from "@/components/flow";
import { Button, Card, SoftButton } from "@/components/ui";
import { PITCH_BRANDS, num, type CollabType } from "@/lib/data";
import { setCollab, useSceneUi } from "@/lib/demo";

/** "₹5k–12k" → [5000, 12000]; null when the brand didn't give a range */
const range = (r: string) => {
  const m = r.match(/₹(\d+)k–(\d+)k/);
  return m ? [+m[1] * 1000, +m[2] * 1000] : null;
};

/** Write a pitch: what you'll make, your rate, a note. It opens a chat with the brand. */
export default function PitchBrandPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const b = PITCH_BRANDS.find((x) => x.id === id) ?? PITCH_BRANDS[0];
  const ui = useSceneUi<{ rate: string; note: string; sent: boolean }>();
  const [reels, setReels] = useState(1);
  const [stories, setStories] = useState(1);
  const [rate, setRate] = useState(ui.rate ?? "");
  const [note, setNote] = useState(ui.note ?? "");
  const [sent, setSent] = useState(!!ui.sent);
  const r = range(b.rate);
  const paid = b.type !== "Barter deal";
  const amount = Number(rate) || 0;
  const high = !!r && amount > r[1];
  const ok = (!paid || amount >= 500) && note.trim().length >= 10;

  if (sent)
    return (
      <Outcome tone="social" obj="paid-collab" barTitle="Pitch" title={`Your pitch is with ${b.brand}`} body="Brands usually reply within 2 days. We'll let you know."
        sheetTitle="What happens next"
        sheet={<Timeline at={1} steps={[{ title: "Pitch sent", body: amount ? `${reels} reel${reels > 1 ? "s" : ""} for ₹${num(amount)}` : undefined }, { title: `${b.brand} replies`, body: "They can accept, pass or suggest another rate." }, { title: "Send a draft" }, { title: "Post and get paid" }]} />}
        actions={<><Button block onClick={() => swapTo(router, `/submissions/${b.id}`)}>Open chat</Button><SoftButton block onClick={() => backTo(router, "/pitch")}>Pitch to another brand</SoftButton></>} />
    );

  const submit = () => {
    if (!ok) {
      // prototype shortcut: fill what's missing, like the other forms
      if (paid && amount < 500) setRate(String(r ? Math.round((r[0] + r[1]) / 2000) * 1000 : 5000));
      if (note.trim().length < 10) setNote(`I'd love to show ${b.brand} in my daily routine. My last reel crossed 98k views.`);
      return;
    }
    const chat = { status: "collab pending approval" as const, last: note, rate: amount || undefined, unread: 0 };
    setCollab(b.id, chat, { ...chat, id: b.id, brand: b.brand, logo: b.logo, type: b.type.toLowerCase() as CollabType, time: "now" });
    setSent(true);
  };
  return (
    <Page title="Pitch" foot={<Button block aria-disabled={!ok} onClick={submit}>Send pitch <ArrowRight size={18} /></Button>}>
      <div className="px-5 pt-3">
        <div className="flex items-center gap-3.5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={b.logo} alt="" className="size-14 logo-disc rounded-full bg-white object-contain p-2" />
          <div>
            <h1 className="text-[22px] font-semibold tracking-[-0.02em]">{b.brand}</h1>
            <p className="mt-0.5 text-[14px] text-muted">{b.type} · {b.rate}</p>
          </div>
        </div>
        <h2 className="pt-8 pb-3 text-[18px] font-semibold tracking-[-0.01em]">What you&apos;ll make</h2>
        <Card className="divide-y divide-line">
          <Count label="Reels" note="On your grid, collab-tagged" n={reels} min={1} set={setReels} />
          <Count label="Stories" note="Up for 24 hours" n={stories} min={0} set={setStories} />
        </Card>
        {paid && (
          <Field className="mt-7" label="Your rate" inputMode="numeric" placeholder="0" value={rate ? num(Number(rate)) : ""} onChange={(e) => setRate(e.target.value.replace(/\D/g, "").slice(0, 7))}
            before={<span className="text-[16px] font-semibold text-muted">₹</span>}
            help={high ? <span className="tn-warn tn-text font-semibold">Above their usual {b.rate}. You can still send it, but it may be declined.</span> : r ? `They usually pay ${b.rate}` : "They're open to your rate"} />
        )}
        <label className="mt-6 block">
          <span className="mb-2 flex justify-between text-[13px] font-semibold text-muted"><span>Your idea</span><span className="tnum">{note.length}/300</span></span>
          <textarea value={note} maxLength={300} onChange={(e) => setNote(e.target.value)} placeholder="What would you film, and why would your followers care?" className="field block h-[120px] w-full resize-none p-4 text-[16px] leading-[1.4] outline-none placeholder:text-muted" />
        </label>
        <p className="mt-3 text-[13px] text-muted">They&apos;ll also see your profile and past results.</p>
      </div>
    </Page>
  );
}

function Count({ label, note, n, min, set }: { label: string; note: string; n: number; min: number; set: (n: number) => void }) {
  const b = "btn-soft v-soft !size-10 !rounded-full !p-0 disabled:opacity-35";
  return (
    <div className="flex items-center gap-3 px-4 py-3.5">
      <div className="flex-1">
        <div className="text-[15px] font-semibold">{label}</div>
        <div className="text-[13px] text-muted">{note}</div>
      </div>
      <button className={b} disabled={n <= min} onClick={() => set(n - 1)} aria-label={`Fewer ${label.toLowerCase()}`}><Minus size={16} /></button>
      <span className="w-6 text-center text-[17px] font-semibold tnum">{n}</span>
      <button className={b} disabled={n >= 5} onClick={() => set(n + 1)} aria-label={`More ${label.toLowerCase()}`}><Plus size={16} /></button>
    </div>
  );
}
