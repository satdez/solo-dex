"use client";

import { startAt } from "@/lib/nav";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Bell, FileText, HelpCircle, Languages, LogOut, Moon, Shield, Star, Sun, Trash2, User, Users } from "@/components/icons";
import { AnimatePresence, InfoSheet, toast } from "@/components/kit";
import { Choices, Page, Row, Rows, Switch } from "@/components/flow";
import { Button, SoftButton } from "@/components/ui";
import { resetDemo, setDemo, useDemo, useSceneUi } from "@/lib/demo";
import { useTheme } from "@/lib/theme";

type Sheet = "language" | "logout" | "delete" | "deleted" | "notifications" | "community" | "rate" | "privacy" | "terms";
const NOTIFY = [["drafts", "Drafts and posts", "Approvals, changes, post checks"], ["money", "Money", "Credits, withdrawals, invoices"], ["chats", "Brand chats", "Messages and offers"], ["fresh", "New challenges", "Once a week, on Monday"]] as const;
const TEXT: Record<"privacy" | "terms", { title: string; points: string[] }> = {
  privacy: { title: "Privacy", points: ["We read the views on posts you submit, nothing else on your Instagram.", "Brands see your handle, drafts and results. Never your number, PAN or bank details.", "You can delete your account at any time."] },
  terms: { title: "Terms", points: ["You keep the rights to your videos. Brands can reshare the posts you make for them.", "Posts stay up for at least 30 days.", "Bought views or followers close the account, and unpaid earnings are lost."] },
};

export default function SettingsPage() {
  const ui = useSceneUi<{ sheet: Sheet }>();
  const router = useRouter();
  const d = useDemo();
  const { state, set } = useTheme();
  const [sheet, setSheet] = useState<Sheet | null>(ui.sheet ?? null);
  const [on, setOn] = useState<Record<string, boolean>>({ drafts: true, money: true, chats: true, fresh: true });
  const [stars, setStars] = useState(0);
  const close = () => setSheet(null);
  const dark = state.mode === "dark";
  const count = Object.values(on).filter(Boolean).length;
  const out = () => { resetDemo(); startAt(router, "/onboarding"); };
  const kyc = { none: "Not done", review: "Checking", failed: "Needs fixing", verified: "Verified" }[d.kyc];
  return (
    <>
      <Page title="Settings">
        <div className="flex flex-col gap-7 px-5 pt-4">
          <Rows label="Account">
            <Row icon={User} title="Edit profile" value={`@${d.handle}`} href="/profile/edit" />
            <Row icon={Shield} title="KYC" value={kyc} href="/payout/kyc" />
          </Rows>
          <Rows label="App">
            <Row icon={Bell} title="Notifications" value={count === 4 ? "All on" : count ? `${count} of 4 on` : "Off"} onClick={() => setSheet("notifications")} />
            <button role="switch" aria-checked={dark} onClick={() => set({ mode: dark ? "light" : "dark" })} className="flex min-h-[58px] w-full items-center gap-3.5 px-4 text-left text-[15px] font-semibold">
              {dark ? <Moon size={20} strokeWidth={1.9} /> : <Sun size={20} strokeWidth={1.9} />}<span className="flex-1">Dark mode</span><Switch on={dark} />
            </button>
            <Row icon={Languages} title="Language" value={d.language} onClick={() => setSheet("language")} />
          </Rows>
          <Rows label="Solo">
            <Row icon={HelpCircle} title="Help" href="/help" />
            <Row icon={Users} title="Creator community" onClick={() => setSheet("community")} />
            <Row icon={Star} title="Rate Solo" onClick={() => setSheet("rate")} />
            <Row icon={Shield} title="Privacy" onClick={() => setSheet("privacy")} />
            <Row icon={FileText} title="Terms" onClick={() => setSheet("terms")} />
          </Rows>
          <Rows>
            <Row icon={LogOut} title="Log out" onClick={() => setSheet("logout")} chevron={false} />
            <Row icon={Trash2} title="Delete account" tone="bad" onClick={() => setSheet("delete")} chevron={false} />
          </Rows>
          <p className="text-center text-[12px] text-muted">Version 4.2.0</p>
        </div>
      </Page>
      <AnimatePresence>
        {sheet === "notifications" && (
          <InfoSheet key="n" title="Notifications" onClose={close}>
            <div className="divide-y divide-line">
              {NOTIFY.map(([id, t, b]) => (
                <button key={id} role="switch" aria-checked={on[id]} onClick={() => setOn({ ...on, [id]: !on[id] })} className="flex min-h-[64px] w-full items-center gap-3 text-left">
                  <span className="flex-1"><span className="block text-[15px] font-semibold">{t}</span><span className="block text-[13px] text-muted">{b}</span></span><Switch on={on[id]} />
                </button>
              ))}
            </div>
          </InfoSheet>
        )}
        {sheet === "language" && <InfoSheet key="l" title="Language" onClose={close}><Choices value={d.language} options={[["English", "English"], ["हिन्दी", "हिन्दी"]]} onPick={(v) => { setDemo({ language: v as typeof d.language }); close(); }} /></InfoSheet>}
        {sheet === "community" && (
          <InfoSheet key="c" title="Creator community" onClose={close}>
            <p className="text-[15px] leading-[1.45] text-muted">A WhatsApp group where creators share drafts, hooks and what&apos;s working this week.</p>
            <a href="https://www.whatsapp.com" target="_blank" rel="noopener noreferrer" onClick={close} className="btn v-jelly mt-6 w-full">Open WhatsApp</a>
          </InfoSheet>
        )}
        {sheet === "rate" && (
          <InfoSheet key="r" title="How is Solo so far?" onClose={close}>
            <div className="flex justify-between px-4 py-2" role="radiogroup" aria-label="Rating">
              {[1, 2, 3, 4, 5].map((n) => <button key={n} role="radio" aria-checked={stars === n} aria-label={`${n} star${n > 1 ? "s" : ""}`} onClick={() => setStars(n)} className="grid size-12 place-items-center"><Star size={32} strokeWidth={1.6} fill={n <= stars ? "currentColor" : "none"} className={n <= stars ? "" : "text-muted"} /></button>)}
            </div>
            <Button block className="mt-5" aria-disabled={!stars} onClick={() => { if (stars) { close(); toast("Thanks for telling us"); } }}>Send</Button>
          </InfoSheet>
        )}
        {(sheet === "privacy" || sheet === "terms") && (
          <InfoSheet key="t" title={TEXT[sheet].title} onClose={close}>
            <ul className="flex flex-col gap-3 text-[15px] leading-[1.45]">{TEXT[sheet].points.map((p) => <li key={p} className="flex gap-3"><span className="mt-[9px] size-1.5 shrink-0 rounded-full bg-faint" />{p}</li>)}</ul>
            <Button block className="mt-6" onClick={close}>Got it</Button>
          </InfoSheet>
        )}
        {sheet === "logout" && (
          <InfoSheet key="o" title="Log out of Solo?" onClose={close}>
            <p className="text-[15px] leading-[1.45] text-muted">Your drafts and money stay safe. Sign back in with the same number.</p>
            <div className="mt-6 flex flex-col gap-3"><Button block onClick={out}>Log out</Button><SoftButton block onClick={close}>Stay</SoftButton></div>
          </InfoSheet>
        )}
        {sheet === "delete" && (
          <InfoSheet key="d" title="Delete your account?" onClose={close}>
            <p className="text-[15px] leading-[1.45] text-muted">Your profile, drafts and chats go for good after 30 days.{d.balance > 0 && <> You still have <b className="text-ink tnum">₹{d.balance.toLocaleString("en-IN")}</b> in your wallet. Withdraw it first, or it&apos;s lost.</>}</p>
            <div className="mt-6 flex flex-col gap-3">
              {d.balance > 0 && <Button block onClick={() => router.push("/payout")}>Withdraw first</Button>}
              <SoftButton block className="text-bad" onClick={() => setSheet("deleted")}>Delete my account</SoftButton>
            </div>
          </InfoSheet>
        )}
        {sheet === "deleted" && (
          <InfoSheet key="x" title="Your account will be deleted" onClose={close}>
            <p className="text-[15px] leading-[1.45] text-muted">It goes for good on 15 January 2027. Sign in before then if you change your mind.</p>
            <div className="mt-6 flex flex-col gap-3"><Button block onClick={() => { close(); toast("Your account stays"); }}>Keep my account</Button><SoftButton block onClick={out}>Log out</SoftButton></div>
          </InfoSheet>
        )}
      </AnimatePresence>
    </>
  );
}
