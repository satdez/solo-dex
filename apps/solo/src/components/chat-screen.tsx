"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { BellOff, CheckCheck, ChevronRight, CircleAlert, FileText, Flag, Gift, Megaphone, MoreHorizontal, Paperclip, Send, Zap } from "@/components/icons";
import { AnimatePresence, InfoSheet, toast } from "./kit";
import { AddressSheet } from "./address-sheet";
import { TopBar } from "./chrome";
import { Notice, Row, Rows, Timeline, type Tone } from "./flow";
import { Button, Card, cx } from "./ui";
import { PITCH_BRANDS, THREAD, num, type Collab, type CollabStatus } from "@/lib/data";
import { setCollab, useSceneUi } from "@/lib/demo";
import "@/app/submissions.css";

type Msg = { from: "me" | "brand"; text: string; time: string; failed?: boolean };
type Sheet = "menu" | "brief" | "steps" | "address" | null;
const TYPE_ICON = { "paid collab": Zap, "barter deal": Gift, "open collab": Megaphone } as const;
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

/** Where the deal is: its steps, and which one you're on. */
function steps(c: Collab) {
  if (c.type === "barter deal") {
    const at: Partial<Record<CollabStatus, number>> = { "address needed": 1, "product shipped": 2, "product received": 3, "draft in-review": 4, "collab ended": 6 };
    return { at: at[c.status] ?? 0, list: [{ title: "Agree the deal" }, { title: "Share your address" }, { title: "Product on its way" }, { title: "Make the reel" }, { title: `${c.brand} reviews your draft` }, { title: "Post it" }] };
  }
  const at: Partial<Record<CollabStatus, number>> = { approved: 1, "brand replied": 1, "draft in-review": 2, "payment processing": 4, "collab ended": 5 };
  return { at: at[c.status] ?? 0, list: [{ title: "Agree the rate" }, { title: "Send a draft" }, { title: `${c.brand} reviews it` }, { title: "Post it" }, { title: "Get paid", body: "Within 7 days of posting." }] };
}

/** A chat with one brand: the deal's progress, your request, the messages, and whatever needs doing next. */
export function ChatScreen({ c, name }: { c: Collab; name: string }) {
  const ui = useSceneUi<{ sheet: Sheet; failedMsg: boolean }>();
  const isBoat = c.id === "philips" && c.status === "brand replied"; // Philips has the full demo conversation
  const pitch = PITCH_BRANDS.find((p) => p.id === c.id);
  const rate = c.rate ?? (c.type === "paid collab" ? THREAD.rate : undefined);
  const TypeIcon = TYPE_ICON[c.type];
  const [msgs, setMsgs] = useState<Msg[]>(() => [
    ...(isBoat ? THREAD.messages : c.status === "collab pending approval" ? [] : [{ from: "brand" as const, text: c.last, time: c.time }]),
    ...(ui.failedMsg ? [{ from: "me" as const, text: "Done! New cut has the case in the first second.", time: "", failed: true }] : []),
  ]);
  const initial = useRef(msgs.length);
  const [sheet, setSheet] = useState<Sheet>(ui.sheet ?? null);
  const [muted, setMuted] = useState(false);
  const [text, setText] = useState("");
  const [typing, setTyping] = useState(false);
  const box = useRef<HTMLInputElement>(null);
  const file = useRef<HTMLInputElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const deal = steps(c);

  // open at the latest message; stay there as new ones arrive
  useEffect(() => { scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: msgs.length > initial.current || typing ? "smooth" : "auto" }); }, [msgs.length, typing]);
  const say = (m: Msg) => setMsgs((x) => [...x, m]);
  /** the brand answers after a beat, so an action feels like a conversation */
  const reply = (t: string) => { setTyping(true); setTimeout(() => { setTyping(false); say({ from: "brand", text: t, time: "now" }); }, 1400); };
  const move = (status: CollabStatus, mine: string, theirs: string) => { say({ from: "me", text: mine, time: "now" }); setCollab(c.id, { status, last: theirs, unread: 0 }); reply(theirs); };
  const send = () => {
    if (!text.trim()) return;
    say({ from: "me", text: text.trim(), time: "now" });
    setCollab(c.id, { last: text.trim(), unread: 0 });
    setText("");
  };

  const next = (): { tone: Tone; title: string; body: ReactNode; action?: ReactNode } | null => {
    const draft = <Button size="sm" onClick={() => file.current?.click()}><Paperclip size={15} /> Send draft</Button>;
    switch (c.status) {
      case "collab pending approval": return { tone: "warn", title: `Waiting for ${c.brand}`, body: "Brands usually reply within 2 days." };
      case "counter offer": return {
        tone: "next", title: "They offered ₹9,000", body: <>You asked for <span className="tnum">₹{num(rate ?? 12000)}</span>.</>, action: <>
          <Button size="sm" onClick={() => { setCollab(c.id, { rate: 9000 }); move("approved", "₹9,000 works. Let's do it!", "You're in! The brief is attached."); }}>Accept ₹9,000</Button>
          <button className="btn-soft v-soft btn-sm" onClick={() => { setText("Could we meet at ₹10,500?"); box.current?.focus(); }}>Suggest another</button>
        </>,
      };
      case "declined": return { tone: "muted", title: `${c.brand} passed this time`, body: "You can pitch to them again in 30 days.", action: <Link href="/pitch" className="btn v-jelly btn-sm">See other brands</Link> };
      case "approved": return { tone: "good", title: "You're in", body: "Read the brief, then send your draft here.", action: <>{draft}<button className="btn-soft v-soft btn-sm" onClick={() => setSheet("brief")}>Read the brief</button></> };
      case "brand replied": return { tone: "next", title: "They want a small change", body: "Send the new version when it's ready.", action: draft };
      case "draft in-review": return { tone: "warn", title: "Draft in review", body: `${c.brand} replies within 36 hours.` };
      case "address needed": return { tone: "next", title: "Where should they send it?", body: "Only this brand sees your address.", action: <Button size="sm" onClick={() => setSheet("address")}>Add address</Button> };
      case "product shipped": return { tone: "warn", title: "On its way", body: "Arriving by Friday.", action: <Button size="sm" onClick={() => move("product received", "It's here! Starting on the reel.", "Great! Send your draft here.")}>I&apos;ve got it</Button> };
      case "product received": return { tone: "next", title: "Your turn to create", body: "Send a draft within 7 days.", action: draft };
      case "payment processing": return { tone: "warn", title: `₹${num(rate ?? 12000)} is on its way`, body: "It lands in your Solo wallet by Friday." };
      case "collab ended": return { tone: "good", title: "All done", body: rate ? `₹${num(rate)} was paid to your wallet.` : "Thanks for posting.", action: <Link href={`/pitch/${c.id}`} className="btn v-jelly btn-sm">Pitch again</Link> };
      default: return null;
    }
  };
  const n = next();

  return (
    <div className="absolute inset-0 flex flex-col">
      <TopBar right={<button onClick={() => setSheet("menu")} aria-label="More" className="grid size-10 place-items-center rounded-full"><MoreHorizontal size={22} /></button>} />
      {/* the brand opens Collab details: everything about the deal, kept off the pitch card */}
      <button type="button" onClick={() => setSheet("brief")} aria-label={`Collab details for ${c.brand}`}
        className="absolute left-16 z-20 flex h-[52px] max-w-[calc(100%-8rem)] items-center gap-2.5 text-left" style={{ top: "var(--safe-top)" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={c.logo} alt="" className="size-8 shrink-0 logo-disc rounded-full bg-white object-contain p-1" />
        <span className="min-w-0">
          <span className="block truncate text-[16px] leading-tight font-semibold">{c.brand}</span>
          <span className="flex items-center gap-0.5 text-[12px] leading-tight text-muted">Collab details <ChevronRight size={12} /></span>
        </span>
        {muted && <BellOff size={14} className="shrink-0 text-muted" />}
      </button>

      {/* where the deal is; tap for all the steps */}
      {c.status !== "declined" && (
        <button onClick={() => setSheet("steps")} className="about-strip flex min-h-[52px] items-center gap-3 px-5 text-left text-[14px]">
          <span className="flex flex-1 gap-1" aria-hidden>
            {deal.list.map((s, i) => <span key={s.title} className="h-1 flex-1 rounded-full" style={{ background: i < deal.at ? "var(--ink)" : i === deal.at ? "#7d5cff" : "color-mix(in srgb, var(--ink) 14%, transparent)" }} />)}
          </span>
          <span className="max-w-[180px] truncate font-semibold">{deal.list[deal.at]?.title ?? "Finished"}</span>
          <ChevronRight size={16} className="text-muted" />
        </button>
      )}

      <div ref={scroller} className="no-scrollbar flex-1 overflow-y-auto">
        <div className="py-5 text-center text-[12px] text-muted">Today</div>
        <div className="flex flex-col gap-3 px-4 pb-6">
          {/* your request */}
          <div className="flex justify-end">
            <Card className="w-[78%] p-4">
              <div className="flex items-start justify-between">
                <span className="paid-pill inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[12px] font-semibold"><TypeIcon size={11} /> {cap(c.type)}</span>
                {(rate || pitch) && <div className="text-right"><div className="text-[12px] text-muted">Your rate</div><div className="text-[18px] font-semibold tnum">{rate ? `₹${num(rate)}` : pitch!.rate}</div></div>}
              </div>
              <div className="mt-1 text-[16px] font-semibold">{c.brand}</div>
              <p className="mt-2 text-[13px] leading-[1.45] text-muted">One reel, 30 to 40 seconds, collab-tagged. Draft first, then post once approved.</p>
            </Card>
          </div>
          {msgs.map((m, i) => (
            <div key={i} className={cx("flex flex-col", m.from === "me" ? "items-end" : "items-start", i >= initial.current && "v-enter")}>
              <div className={cx("bubble max-w-[78%] rounded-[20px] px-4 py-2.5 text-[15px] leading-[1.4]", m.from === "me" ? "me v-jelly rounded-br-md" : "them v-card rounded-bl-md", m.failed && "opacity-60")}>
                {m.text}
                {m.time && <div className={cx("mt-1 flex items-center justify-end gap-1 text-[11px]", m.from === "me" ? "opacity-70" : "text-muted")}>{m.time} {m.from === "me" && <CheckCheck size={12} />}</div>}
              </div>
              {m.failed && (
                <button onClick={() => { setMsgs((x) => x.map((y) => (y === m ? { ...y, failed: false, time: "now" } : y))); toast("Message sent"); }} className="mt-1 flex min-h-9 items-center gap-1.5 text-[13px] font-semibold text-bad">
                  <CircleAlert size={14} /> Not sent. Tap to try again
                </button>
              )}
            </div>
          ))}
          {typing && <div className="v-enter flex"><span className="bubble them v-card rounded-[20px] rounded-bl-md px-4 py-3 text-[13px] text-muted">{c.brand} is typing…</span></div>}
          {n && !typing && <Notice tone={n.tone} title={n.title} action={n.action} className="v-fade mt-2">{n.body}</Notice>}
        </div>
      </div>

      <input ref={file} type="file" accept="video/*,image/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) move("draft in-review", `📎 ${f.name}`, "Got it! We'll get back within 36 hours."); e.target.value = ""; }} />
      {c.status === "declined" || c.status === "collab ended" ? (
        <div className="composer v-glass px-5 pt-4 pb-10 text-center text-[14px] text-muted">This chat is closed</div>
      ) : (
        <div className="composer v-glass flex items-center gap-2 px-4 pt-3 pb-10">
          <button onClick={() => file.current?.click()} aria-label="Attach a file" className="grid size-10 place-items-center rounded-full text-muted"><Paperclip size={20} /></button>
          <input ref={box} value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send()} placeholder="Message" aria-label="Message" className="h-11 min-w-0 flex-1 bg-transparent text-[16px] outline-none placeholder:text-muted" />
          <button onClick={send} aria-label="Send" aria-disabled={!text.trim()} className="btn v-jelly !h-10 !w-10 !rounded-full !p-0"><Send size={17} /></button>
        </div>
      )}

      <AnimatePresence>
        {sheet === "menu" && (
          <InfoSheet key="menu" title={c.brand} onClose={() => setSheet(null)}>
            <Rows>
              <Row icon={FileText} title="Collab details" onClick={() => setSheet("brief")} />
              <Row icon={BellOff} title={muted ? "Unmute this chat" : "Mute this chat"} chevron={false} onClick={() => { setMuted(!muted); setSheet(null); toast(muted ? `${c.brand} unmuted` : `${c.brand} muted`); }} />
              <Row icon={Flag} title="Report a problem" href="/help" />
            </Rows>
          </InfoSheet>
        )}
        {sheet === "brief" && (
          <InfoSheet key="brief" title="Collab details" onClose={() => setSheet(null)}>
            {/* everything about this deal in one place: the pitch card only says who, what they're after and what you get */}
            <div className="flex items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={c.logo} alt="" className="size-11 shrink-0 logo-disc rounded-full bg-white object-contain p-1.5" />
              <div className="min-w-0">
                <div className="truncate text-[17px] font-semibold">{c.brand}</div>
                <div className="mt-0.5 flex items-center gap-1.5 text-[13px] text-muted"><TypeIcon size={13} /> {cap(c.type)}</div>
              </div>
            </div>
            <dl className="cd-list mt-5">
              <div><dt>You get</dt><dd className="tnum">{rate ? `₹${num(rate)}` : pitch?.rate === "Apply" ? "Your rate" : pitch?.rate ?? "To agree"}</dd></div>
              {pitch && <div><dt>What they want</dt><dd>{pitch.wants}</dd></div>}
              <div><dt>What to make</dt><dd>{pitch ? pitch.makes.join(" + ") : "1 reel"}</dd></div>
              {pitch && <div><dt>Who can join</dt><dd>{pitch.followers === "Any size" ? "Any size of account" : `${pitch.followers} followers`}</dd></div>}
              {c.status !== "declined" && (
                <div><dt>Where it stands</dt><dd><button type="button" onClick={() => setSheet("steps")} className="inline-flex items-center gap-1 font-semibold">{deal.list[deal.at]?.title ?? "Finished"} <ChevronRight size={14} className="text-muted" /></button></dd></div>
              )}
            </dl>
            <h3 className="mt-6 text-[13px] font-semibold text-muted">The brief</h3>
            <p className="mt-1.5 text-[15px] leading-[1.5]">{c.id === "philips" ? THREAD.about : `${cap(c.type)} with ${c.brand}: one reel on your grid, collab-tagged. Draft first, then post after approval.`}</p>
            <ul className="mt-3 flex list-disc flex-col gap-2 pl-5 text-[14px] text-muted">
              {["30 to 40 seconds, vertical", "Product in the first 3 seconds", "Keep the post up for 30 days", `${c.brand} can reuse it for 3 months`].map((t) => <li key={t}>{t}</li>)}
            </ul>
            <Button block className="mt-6" onClick={() => setSheet(null)}>Got it</Button>
          </InfoSheet>
        )}
        {sheet === "steps" && (
          <InfoSheet key="steps" title={`Your deal with ${c.brand}`} onClose={() => setSheet(null)}><div className="pt-1"><Timeline steps={deal.list} at={deal.at} /></div></InfoSheet>
        )}
        {sheet === "address" && <AddressSheet key="address" name={name} onClose={() => setSheet(null)} cta="Share address" onSave={(a) => { setSheet(null); move("product shipped", `📍 ${a}`, "Thanks! It ships today."); }} />}
      </AnimatePresence>
    </div>
  );
}
