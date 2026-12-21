"use client";

import { useState } from "react";
import { ChevronDown } from "@/components/icons";
import { AnimatePresence, InfoSheet, toast } from "@/components/kit";
import { Notice, Page, Rows, Timeline } from "@/components/flow";
import { Button, Chip, cx } from "@/components/ui";
import { useSceneUi } from "@/lib/demo";

const FAQ: { label: string; items: [string, string][] }[] = [
  { label: "Money", items: [
    ["When do I get paid?", "We count your views one last time when a challenge ends. The money reaches your wallet within 7 days, and you can withdraw it right away."],
    ["Why was 1% taken from my withdrawal?", "That's TDS, a tax we have to deduct. It shows in your Form 26AS and you can claim it when you file taxes."],
    ["My withdrawal failed", "The money goes back to your Solo wallet. Check that the account is in your own name, then try again."],
  ] },
  { label: "Drafts and posts", items: [
    ["How long does a draft check take?", "Usually under 24 hours. You'll get a notification either way."],
    ["My draft was sent back", "Open the challenge to see what to change, fix it and send it again. It doesn't count against you."],
    ["Can I delete my post later?", "Keep it up for 30 days. If it goes down sooner, its views stop counting."],
  ] },
];
const TOPICS = ["Payout", "Draft or post", "Brand chat", "My account"];

export default function Help() {
  const ui = useSceneUi<{ sheet: "ticket"; ticket: boolean }>();
  const [open, setOpen] = useState<string | null>(null);
  const [sheet, setSheet] = useState(ui.sheet === "ticket");
  const [ticket, setTicket] = useState<{ topic: string; text: string } | null>(ui.ticket ? { topic: "Payout", text: "My withdrawal of ₹2,500 hasn't reached my bank yet." } : null);
  const [topic, setTopic] = useState(TOPICS[0]);
  const [text, setText] = useState("");
  const ok = text.trim().length > 9;
  return (
    <>
      <Page title="Help" foot={ticket ? undefined : <Button block onClick={() => setSheet(true)}>Write to us</Button>}>
        <div className="flex flex-col gap-7 px-5 pt-4">
          {ticket && (
            <div className="flex flex-col gap-5">
              <Notice tone="warn" title={`Ticket 4821 · ${ticket.topic}`}>{ticket.text}</Notice>
              <Timeline at={1} steps={[{ title: "We got your message" }, { title: "Someone is looking into it", body: "We reply within 24 hours, in your notifications" }, { title: "Solved" }]} />
              <button onClick={() => { setTicket(null); toast("Ticket closed"); }} className="btn-soft v-soft w-full">It&apos;s solved, close the ticket</button>
            </div>
          )}
          {FAQ.map((g) => (
            <Rows key={g.label} label={g.label}>
              {g.items.map(([q, a]) => {
                const on = open === q;
                return (
                  <div key={q}>
                    <button aria-expanded={on} onClick={() => setOpen(on ? null : q)} className="flex min-h-[58px] w-full items-center gap-3 px-4 py-3 text-left text-[15px] font-semibold">
                      <span className="flex-1">{q}</span><ChevronDown size={18} className={cx("shrink-0 text-muted transition-transform duration-200", on && "rotate-180")} />
                    </button>
                    {on && <p className="v-fade px-4 pb-4 text-[14px] leading-[1.5] text-muted">{a}</p>}
                  </div>
                );
              })}
            </Rows>
          ))}
        </div>
      </Page>
      <AnimatePresence>
        {sheet && (
          <InfoSheet key="t" title="What's wrong?" onClose={() => setSheet(false)}>
            <div className="flex flex-wrap gap-2">{TOPICS.map((t) => <Chip key={t} on={t === topic} onClick={() => setTopic(t)}>{t}</Chip>)}</div>
            <textarea aria-label="Your message" rows={4} value={text} onChange={(e) => setText(e.target.value)} placeholder="Tell us what happened" className="field mt-4 w-full resize-none p-4 text-[16px] leading-[1.45] outline-none placeholder:text-muted" />
            <p className="mt-2 text-[13px] text-muted">We reply within 24 hours.</p>
            <Button block className="mt-5" aria-disabled={!ok} onClick={() => { if (!ok) return; setTicket({ topic, text: text.trim() }); setSheet(false); setText(""); toast("Sent. We'll reply within 24 hours"); }}>Send</Button>
          </InfoSheet>
        )}
      </AnimatePresence>
    </>
  );
}
