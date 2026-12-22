"use client";
/** Payout, Variation B. The page now leads with what you can do, not with what happened (docs/variation-b-rationale.md):
 *  1. your card, bigger and yours to style (Customise opens the card studio); Spend leads and Withdraw sits beside it, one tap away
 *  2. "Needs you": every item that is holding money back, each with its own button (upload invoice, fix a bounced payout)
 *  3. what's coming, your scratch cards, then the history: a record, grouped by day, with nothing to do in it */
import Link from "next/link";
import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { ArrowRight, ArrowUpRight, ChevronRight, Landmark, Paintbrush, RotateCcw, Upload } from "@/components/icons";
import { Scroll, TAB_SPACE, TopBar } from "@/components/chrome";
import { Empty, Obj } from "@/components/flow";
import { SettingsButton } from "@/components/kit";
import { RewardFan } from "@/components/reward-room";
import { UpiMark } from "@/components/upi-mark";
import { MIN_WITHDRAW, num, type Tx } from "@/lib/data";
import type { Demo } from "@/lib/demo";
import { BTitle, Reveal, Segmented } from "./b-ui";
import { iconSrc, useDarkMode } from "@/lib/neon-icon";
import { PAINT_GLOW, SoloCard, screenTint, useCardStyle } from "./solo-card";
import { creatorTier } from "./profile-b";

type Props = {
  d: Demo; to: string | null | undefined; ready: boolean; pending: number;
  onWithdraw: () => void; onPending: () => void; onOpen: (id: string) => void; onInvoice: (t: Tx) => void; onRetry: (t: Tx) => void;
  invoicePick: (t: Tx, className: string, children: ReactNode) => ReactNode;
  txIcon: (t: Tx, size: number) => ReactNode; txLabel: (t: Tx) => string; txSign: (t: Tx) => string; out: (t: Tx) => boolean; returned: (t: Tx) => boolean;
};

export function PayoutBody(p: Props) {
  const { d, to, ready, pending } = p;
  const style = useCardStyle();
  const dark = useDarkMode();
  const [flipped, setFlipped] = useState(false);
  const [filter, setFilter] = useState<"all" | "in" | "out">("all");
  const jobs = d.txs.filter((t) => t.state === "pending-invoice" || t.state === "reupload" || t.state === "failed");
  const history = d.txs.filter((t) => !jobs.includes(t)).filter((t) => filter === "all" || (filter === "out") === p.out(t));
  const days = [...new Set(history.map((t) => t.date))];
  const low = d.balance < MIN_WITHDRAW;
  const gate = d.earned === 0 ? { label: "Find your first challenge", href: "/challenges" }
    : d.kyc === "none" ? { label: "Verify to withdraw", href: "/payout/kyc" }
    : d.kyc === "failed" ? { label: "Fix your KYC", href: "/payout/kyc" }
    : d.kyc === "review" ? { label: "Verifying your details", href: "/payout/kyc" }
    : !to ? { label: "Add UPI or bank", href: "/payout/method" } : null;
  const bank = d.payTo === "bank" && !!d.bank;
  const tint = { "--tint": screenTint(PAINT_GLOW[style.preset]).fill } as CSSProperties; // the card's colour, for the earnings band

  return (
    <>
      <Scroll bottom={TAB_SPACE} className="b-ground">
        <TopBar title="Payout" right={<SettingsButton />} />
        <div className={`b-pay-top px-5 pt-2 ${d.earned > 0 ? "b-sheet-top" : ""}`}>
          {/* card tools: two round icon buttons sitting on the card's bottom corners (flip left, customise right), outside
              the card so they don't turn with it. Icon only and small, so Spend / Withdraw keep the spotlight; each has a
              44px touch area and a spoken label. They clear the handle and the UPI mark (both 18px up from the edge). */}
          <div className="relative">
            <SoloCard who={{ name: d.name, handle: d.handle, balance: d.balance, to: ready ? to : null, bank }} style={style} tier={creatorTier(d)} flipped={flipped} onFlip={() => setFlipped(!flipped)} />
            <button type="button" onClick={() => setFlipped(!flipped)} aria-label={flipped ? "Show the front of your card" : "Flip for your QR"} className="b-card-tool b-press" data-side="left"><RotateCcw size={17} /></button>
            <Link href="/payout/card" aria-label="Customise card" className="b-card-tool b-press" data-side="right"><Paintbrush size={17} /></Link>
          </div>
          <div className="mt-9">
            {gate ? (
              <Link href={gate.href} className="b-cta b-press">{gate.label} <ArrowRight size={18} /></Link>
            ) : (
              <>
                <div className="flex gap-2.5">
                  <Link href="/rewards" className="b-cta b-press flex-1"><img src={iconSrc("cash-coin", dark)} alt="" width={26} height={26} className="b-cta-obj" /> Spend</Link>
                  <button type="button" onClick={p.onWithdraw} disabled={low} className="b-cta-soft b-press flex-1">
                    {bank ? <Landmark size={18} /> : <UpiMark size={18} />} Withdraw
                  </button>
                </div>
                <p className="mt-2.5 text-center text-[12px] text-muted tnum">{low ? `₹${num(MIN_WITHDRAW - d.balance)} more and you can withdraw` : "Partner deals cost less when you pay from your wallet"}</p>
              </>
            )}
          </div>

        </div>

        {/* section 2, cut off from the money above and the jobs below: lifetime earnings, the number that only grows.
            A record, labelled and set apart from the balance on the card, so it never reads as a second amount to spend */}
        {d.earned > 0 && (
          <EarnedBand earned={d.earned} week={d.week} style={tint} />
        )}

        {/* section 3: everything else, on a sheet whose rounded top sits over the earnings band */}
        <div className={d.earned > 0 ? "b-sheet-bottom" : undefined} style={tint}>
        {jobs.length > 0 && (
          <section id="needs">
            <BTitle>Needs you <span className="b-count">{jobs.length}</span></BTitle>
            <div className="flex flex-col gap-3 px-5">
              {jobs.map((t, i) => <Reveal key={t.id} delay={i * 60}><Job t={t} {...p} /></Reveal>)}
            </div>
          </section>
        )}

        {pending > 0 && (
          <>
            <BTitle>On the way</BTitle>
            <div className="px-5">
              <button type="button" onClick={p.onPending} className="b-row b-press w-full text-left">
                <Obj obj="in-review" size={36} />
                <span className="min-w-0 flex-1">
                  <span className="block text-[15px] font-semibold">Coming to your wallet</span>
                  <span className="mt-0.5 block truncate text-[13px] text-muted">{d.pending.length === 1 ? d.pending[0].title : `${d.pending.length} challenges`}</span>
                </span>
                <span className="text-[16px] font-semibold tnum">₹{num(pending)}</span>
                <ChevronRight size={17} className="text-muted" />
              </button>
            </div>
          </>
        )}

        <BTitle>Scratch cards</BTitle>
        <RewardFan />

        <BTitle right={d.txs.length > 3 ? <Segmented value={filter} onChange={setFilter} options={[{ id: "all", label: "All" }, { id: "in", label: "In" }, { id: "out", label: "Out" }]} /> : undefined}>History</BTitle>
        <div key={filter} className="b-swap px-5">
          {history.length === 0 && <Empty obj="wallet" title="Nothing here yet" body="Earnings and withdrawals show up here, with the status of each one." />}
          {days.map((day) => (
            <div key={day} className="pb-4">
              <div className="b-day">{day}</div>
              <div className="b-list">
                {history.filter((t) => t.date === day).map((t) => (
                  <button key={t.id} type="button" onClick={() => p.onOpen(t.id)} className="b-tx b-press">
                    {p.txIcon(t, 34)}
                    <span className="min-w-0 flex-1 text-left">
                      <span className="block truncate text-[15px] font-semibold">{t.title}</span>
                      <span className="mt-0.5 block truncate text-[12.5px] text-muted first-letter:uppercase">{p.txLabel(t)}</span>
                    </span>
                    <span className={`text-[16px] font-semibold tnum ${p.out(t) ? "text-muted" : ""} ${p.returned(t) ? "line-through" : ""}`}>{p.txSign(t)}₹{num(t.amount)}</span>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
        </div>
      </Scroll>
      <div className="tab-fade pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[140px]" />
    </>
  );
}

/** One thing that's holding money back: what, how much, why, and the button that fixes it. */
function Job({ t, invoicePick, onRetry, txIcon }: { t: Tx } & Props) {
  const invoice = t.state !== "failed";
  return (
    <div className="b-job" data-tone={t.state === "pending-invoice" ? "warn" : "bad"}>
      <div className="flex items-start gap-3">
        {txIcon(t, 40)}
        <div className="min-w-0 flex-1">
          <div className="text-[16px] leading-snug font-semibold">
            {t.state === "pending-invoice" ? `Upload an invoice to get ₹${num(t.amount)}` : t.state === "reupload" ? `Your invoice came back` : `₹${num(t.amount)} didn't reach your bank`}
          </div>
          <div className="mt-1 text-[13px] leading-snug text-muted">{t.state === "pending-invoice" ? t.title : t.note}</div>
          {t.state === "failed" && <div className="mt-1 text-[13px] text-muted">The money is back in your Solo wallet.</div>}
        </div>
      </div>
      <div className="mt-3.5 flex gap-2">
        {invoice ? (
          <>
            {invoicePick(t, "b-job-cta b-press cursor-pointer", <><Upload size={16} /> {t.state === "reupload" ? "Upload new invoice" : "Upload invoice"}</>)}
            <Link href="/help" className="b-job-soft b-press">How to make one</Link>
          </>
        ) : (
          <>
            <button type="button" onClick={() => onRetry(t)} className="b-job-cta b-press">Try again</button>
            <Link href="/payout/method" className="b-job-soft b-press">Change UPI</Link>
          </>
        )}
      </div>
    </div>
  );
}

/* The earnings band between the money sheet and Needs you. Its cut is one drawn line: slim at the sides, where the label and
   this week's figure sit, it swells around the total in the middle with soft S-shoulders, and rounds into the sheets at the
   screen edges. The sheets are flat; the shapes over the band are filled in their colour, so the seam can't show. */
const CUT = { r: 24, side: 30, rise: 13, shoulder: 30, pad: 16 };
function EarnedBand({ earned, week, style }: { earned: number; week: number; style: CSSProperties }) {
  const box = useRef<HTMLElement>(null), amt = useRef<HTMLSpanElement>(null);
  const [m, setM] = useState({ w: 402, a: 110 });
  useLayoutEffect(() => {
    const el = box.current, a = amt.current;
    if (!el || !a) return;
    const read = () => setM({ w: el.clientWidth, a: a.offsetWidth });
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el); ro.observe(a);
    return () => ro.disconnect();
  }, []);
  const { r, side, rise, shoulder, pad } = CUT, H = r * 2 + side, k = 0.552 * r;
  const { w } = m, half = m.a / 2 + pad, c = w / 2;
  const x1 = c - half - shoulder, x2 = c - half, x3 = c + half, x4 = c + half + shoulder, s2 = shoulder / 2;
  const t = r, tb = r - rise, b = r + side, bb = b + rise;
  // the money sheet's lower edge, left to right; then the Needs you sheet's upper edge
  const top = `M0 0 C0 ${k} ${r - k} ${t} ${r} ${t} L${x1} ${t} C${x1 + s2} ${t} ${x2 - s2} ${tb} ${x2} ${tb} L${x3} ${tb} C${x3 + s2} ${tb} ${x4 - s2} ${t} ${x4} ${t} L${w - r} ${t} C${w - r + k} ${t} ${w} ${k} ${w} 0`;
  const bot = `M0 ${H} C0 ${H - k} ${r - k} ${b} ${r} ${b} L${x1} ${b} C${x1 + s2} ${b} ${x2 - s2} ${bb} ${x2} ${bb} L${x3} ${bb} C${x3 + s2} ${bb} ${x4 - s2} ${b} ${x4} ${b} L${w - r} ${b} C${w - r + k} ${b} ${w} ${H - k} ${w} ${H}`;
  return (
    <section ref={box} className="b-earned" aria-label="Earned on Solo" style={{ ...style, height: H }}>
      <svg className="b-earned-cut" width={w} height={H} viewBox={`0 0 ${w} ${H}`} aria-hidden>
        <path d={`${top} L${w + 1} -1 L-1 -1 Z`} className="b-cut-fill" />
        <path d={`${bot} L${w + 1} ${H + 1} L-1 ${H + 1} Z`} className="b-cut-fill" />
        <path d={top} className="b-cut-line" />
        <path d={bot} className="b-cut-line" />
      </svg>
      {/* one line: what it is, the total in the middle, and that it's still growing */}
      <span className="text-[12px] font-medium text-muted">Earned on Solo</span>
      <span ref={amt} className="b-earned-amt tnum">₹{num(earned)}</span>
      <span className="flex items-center justify-end gap-0.5 text-[12px] font-medium text-muted tnum">{week > 0 && <><ArrowUpRight size={13} />₹{num(week)} this week</>}</span>
    </section>
  );
}
