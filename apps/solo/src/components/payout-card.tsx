"use client";

import Link from "next/link";
import { Landmark } from "@/components/icons";
import { num } from "@/lib/data";
import type { Demo } from "@/lib/demo";
import { useTilt } from "@/lib/use-tilt";
import { CountUp } from "./motion";
import { UpiMark } from "./upi-mark";
import "@/app/payout-card.css";

// the bolt struck out of the Solo coin (same path as gold-coin.tsx)
const COIN = "M60.0011 13C69.942 13.0004 77.9999 21.0599 78 31.0007C77.9996 40.9413 69.9418 48.9995 60.0011 49C50.0599 49 42.0004 40.9415 42 31.0007C42.0001 21.0595 50.0597 13 60.0011 13ZM66.2782 20.6373C66.6134 20.0646 65.9242 19.5089 65.4442 19.8921L52.4058 30.3053C51.9865 30.6185 52.1476 31.2051 52.5843 31.3221L58.339 32.864L53.7238 41.3556C53.3868 41.9288 54.0776 42.4849 54.5579 42.1002L67.6259 31.6638C67.983 31.3774 67.8683 30.7967 67.4178 30.6744L61.6699 29.122L66.2782 20.6373Z";

/**
 * Your money as a metal card: how much, whose, where it goes and how. Built in layers, bottom up: base, brushed texture,
 * sheen, inner highlight, border, engraving. It leans with the phone (or your finger) and the sheen runs across it.
 * No chip, number or expiry: it isn't a card you can pay with. Dark until there's somewhere to send the money.
 */
export function PayoutCard({ d }: { d: Demo }) {
  const ref = useTilt<HTMLDivElement>();
  const bank = d.payTo === "bank" && d.bank ? d.bank : null;
  const to = bank ? `${bank.name} ••${bank.last4}` : d.upi;
  const live = d.kyc === "verified" && !!to;
  const why = d.earned === 0 ? "Your first payout lands here" : d.kyc === "none" ? "Verify once to withdraw" : d.kyc === "review" ? "We're checking your PAN" : d.kyc === "failed" ? "Your PAN needs fixing" : "Add UPI or a bank account";
  return (
    <div ref={ref} className="pc" data-live={live || undefined}>
      <div className="pc-shadow" aria-hidden />
      <div className="pc-body">
        <span className="pc-base" aria-hidden />
        <span className="pc-brush" aria-hidden />
        <span className="pc-sheen" aria-hidden><i /></span>
        <span className="pc-glow" aria-hidden />
        <span className="pc-edge" aria-hidden />
        <div className="pc-ink">
          <div className="flex items-start justify-between">
            <span className="text-[14px] font-semibold">{live ? "Ready to withdraw" : "In your wallet"}</span>
            <svg viewBox="42 13 36 36" width="26" height="26" fill="currentColor" fillRule="evenodd" className="pc-cut" aria-label="Solo"><path d={COIN} /></svg>
          </div>
          <div className="v-display pc-amount tnum" aria-label={`₹${num(d.balance)}`}><span className="mr-[.05em]">₹</span><CountUp value={d.balance} /></div>
          <div className="mt-auto flex items-end justify-between gap-4">
            {live ? (
              <Link href="/payout/method" className="-m-2 min-w-0 flex-1 p-2" aria-label={`Paid to ${to}. Change`}>
                <span className="block truncate text-[12px] font-semibold tracking-[.08em] uppercase">{d.name}</span>
                <span className="mt-1 flex items-baseline gap-2.5"><span className="flex min-w-0 text-[15px] font-semibold tracking-[.04em] tnum"><span className="truncate">{bank ? bank.name : to}</span>{bank && <span className="shrink-0 pl-1.5">••{bank.last4}</span>}</span><span className="shrink-0 text-[12px] font-semibold underline decoration-1 underline-offset-[3px]">Change</span></span>
              </Link>
            ) : (
              <span className="min-w-0 flex-1"><span className="block truncate text-[12px] font-semibold tracking-[.08em] uppercase">{d.name}</span><span className="mt-1 block text-[15px] font-semibold">{why}</span></span>
            )}
            {live && <span className="flex shrink-0 items-center gap-1.5 text-[16px] font-semibold">{bank ? <><Landmark size={20} strokeWidth={2} /> Bank</> : <><UpiMark size={22} /> UPI</>}</span>}
          </div>
        </div>
      </div>
    </div>
  );
}
