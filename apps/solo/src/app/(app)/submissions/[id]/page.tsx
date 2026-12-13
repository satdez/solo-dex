"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import { BellOff, CheckCheck, FileText, Flag, Gift, Megaphone, MoreHorizontal, Paperclip, Send, Zap } from "lucide-react";
import { AnimatePresence, InfoSheet, toast } from "@/components/kit";
import { TopBar } from "@/components/chrome";
import { Card, cx } from "@/components/ui";
import { COLLABS, PITCH_BRANDS, THREAD, num } from "@/lib/data";

/** Figma: Solo app DM → brand thread with the collab-request card. */
const TYPE_ICON = { "paid collab": Zap, "barter deal": Gift, "open collab": Megaphone } as const;

export default function Thread() {
  // each brand opens its own thread: boAt has the full demo conversation, the others start from their last message
  const { id } = useParams<{ id: string }>();
  const collab = COLLABS.find((c) => c.id === id) ?? COLLABS[0];
  const isBoat = collab.id === "boat";
  const pitch = PITCH_BRANDS.find((p) => p.id === collab.id);
  const brand = isBoat ? THREAD.brand : collab.brand;
  const logo = isBoat ? THREAD.logo : collab.logo;
  const rate = collab.type === "paid collab" ? `₹${num(THREAD.rate)}` : pitch?.rate ?? "";
  const TypeIcon = TYPE_ICON[collab.type];
  const [msgs, setMsgs] = useState(isBoat ? THREAD.messages : [{ from: "brand" as const, text: collab.last, time: collab.time }]);
  const [menu, setMenu] = useState(false);
  const attach = (name: string) => {
    setMsgs((m) => [...m, { from: "me", text: `📎 ${name}`, time: "now" }]);
    toast("File sent");
  };
  const [text, setText] = useState("");
  const send = () => {
    if (!text.trim()) return;
    setMsgs((m) => [...m, { from: "me", text, time: "now" }]);
    setText("");
  };
  return (
    <div className="absolute inset-0 flex flex-col">
      <TopBar
        right={<button onClick={() => setMenu(true)} aria-label="More" className="grid size-10 place-items-center rounded-full"><MoreHorizontal size={22} /></button>}
        title={undefined}
      />
      <div className="absolute left-16 flex h-[52px] items-center gap-2.5" style={{ top: "var(--safe-top)" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={logo} alt="" className="size-8 rounded-full bg-white object-contain p-1" />
        <span className="text-[16px] font-semibold">{brand}</span>
      </div>

      <div className="no-scrollbar flex-1 overflow-y-auto">
        <div className="about-strip px-5 py-4">
          <div className="text-[12px] text-muted">About this collab:</div>
          <p className="mt-1 text-[14px]">{isBoat ? THREAD.about : `${collab.type[0].toUpperCase()}${collab.type.slice(1)} with ${brand}. Status: ${collab.status}.`}</p>
        </div>

        <div className="py-5 text-center text-[12px] text-muted">Today</div>

        <div className="flex flex-col gap-3 px-4">
          {/* collab request card */}
          <div className="flex justify-end">
            <Card hue="sun" className="w-[78%] p-4">
              <div className="flex items-start justify-between">
                <span className="paid-pill inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[12px] font-semibold">
                  <TypeIcon size={11} /> {collab.type[0].toUpperCase() + collab.type.slice(1)}
                </span>
                <div className="text-right">
                  <div className="text-[11px] text-muted">Collab rate:</div>
                  <div className="text-[18px] font-semibold tnum">{rate}</div>
                </div>
              </div>
              <div className="mt-1 text-[16px] font-semibold">{brand}</div>
              <div className="my-3 h-px bg-line" />
              <div className="text-[12px] text-muted">Brief note:</div>
              <p className="mt-1 text-[13px]">One reel, 30–40 sec, collab-tagged. Draft first; post after approval. Usage rights for 3 months.</p>
            </Card>
          </div>
          {msgs.map((m, i) => (
            <div key={i} className={cx("flex", m.from === "me" ? "justify-end" : "justify-start", i >= (isBoat ? THREAD.messages.length : 1) && "v-enter")}>
              <div className={cx("bubble max-w-[78%] rounded-[20px] px-4 py-2.5 text-[14px]", m.from === "me" ? "me v-jelly rounded-br-md" : "them v-card rounded-bl-md")}>
                {m.text}
                <div className={cx("mt-1 flex items-center justify-end gap-1 text-[11px]", m.from === "me" ? "opacity-70" : "text-muted")}>
                  {m.time} {m.from === "me" && <CheckCheck size={12} />}
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="h-6" />
      </div>

      <div className="composer v-glass flex items-center gap-3 px-4 pt-3 pb-10">
        <label aria-label="Attach a file" className="grid size-9 cursor-pointer place-items-center rounded-full text-muted">
          <Paperclip size={20} />
          <input type="file" className="sr-only" onChange={(e) => { const f = e.target.files?.[0]; if (f) attach(f.name); e.target.value = ""; }} />
        </label>
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && send()}
          placeholder="Send a message..."
          className="h-11 flex-1 bg-transparent text-[15px] outline-none placeholder:text-muted"
        />
        <button onClick={send} aria-label="Send" className="btn v-jelly !h-10 !w-10 !rounded-full !p-0">
          <Send size={17} />
        </button>
      </div>

      <AnimatePresence>
        {menu && (
          <InfoSheet key="menu" title={brand} onClose={() => setMenu(false)}>
            <div className="divide-y divide-line">
              {[
                { icon: FileText, label: "View brief", run: () => toast(isBoat ? THREAD.about.slice(0, 60) + "…" : "Brief shared in the chat") },
                { icon: BellOff, label: "Mute this chat", run: () => toast(`${brand} muted`) },
                { icon: Flag, label: "Report a problem", run: () => toast("Thanks, our team will look into it") },
              ].map(({ icon: Icon, label, run }) => (
                <button key={label} onClick={() => { setMenu(false); run(); }} className="flex w-full items-center gap-3 py-3.5 text-left text-[15px] font-semibold">
                  <Icon size={19} /> {label}
                </button>
              ))}
            </div>
          </InfoSheet>
        )}
      </AnimatePresence>
    </div>
  );
}
