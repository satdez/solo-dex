"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { ArrowRight } from "@/components/icons";
import { backTo, goBack, previous } from "@/lib/nav";
import { Field, Outcome, Page, Timeline, useCountdown } from "@/components/flow";
import { Steps } from "@/components/motion";
import { toast } from "@/components/kit";
import { Button, Card, SoftButton } from "@/components/ui";
import { setDemo, skipWait, useDemo, useSceneUi } from "@/lib/demo";

type Step = "email" | "code" | "pan" | "name" | "review" | "done";
const FORM: Step[] = ["email", "code", "pan", "name"];
const okEmail = (v: string) => /^\S+@\S+\.\S{2,}$/.test(v);
const okPan = (v: string) => /^[A-Z]{5}\d{4}[A-Z]$/.test(v);

/** KYC, once: email, its code, PAN, then confirm the name on it. Needed before the first withdrawal. */
export default function Kyc() {
  const ui = useSceneUi<{ step: Step; email: string; pan: string; tried: boolean }>();
  const router = useRouter();
  const { kyc, email: saved } = useDemo();
  const [step, setStep] = useState<Step>(ui.step ?? (kyc === "review" ? "review" : kyc === "verified" ? "done" : saved ? "pan" : "email"));
  const [dir, setDir] = useState(1);
  const [email, setEmail] = useState(ui.email ?? saved ?? "");
  const [code, setCode] = useState("");
  const [pan, setPan] = useState(ui.pan ?? "");
  const [tried, setTried] = useState(!!ui.tried);
  const [left, setLeft] = useCountdown(30, step !== "code" || !!ui.step);
  const go = (s: Step) => { setDir(FORM.indexOf(s) >= FORM.indexOf(step) ? 1 : -1); setTried(false); setStep(s); };

  // checked while this screen is open: move on to the good news
  if (step === "review" && kyc !== "verified")
    return (
      <Outcome tone="warn" obj="in-review" barTitle="KYC" onBack={() => goBack(router)} title="We're checking your PAN" body="It usually takes under an hour. We'll let you know."
        sheetTitle="Your KYC"
        sheet={<Timeline at={2} steps={[{ title: "Email confirmed", body: email || "satish@example.com" }, { title: "PAN sent" }, { title: "We check it with the tax department" }, { title: "Withdraw your earnings" }]} />}
        actions={<><Link href="/payout/method" className="btn v-jelly w-full">Add UPI or bank meanwhile</Link><SoftButton block onClick={skipWait}>Check again</SoftButton></>} />
    );
  if (step === "done" || step === "review")
    return (
      <Outcome tone="good" obj="verify-ig" barTitle="KYC" onBack={() => goBack(router)} title="You're verified" body="You won't need to do this again. Tell us where to pay you and you're set."
        actions={<><Link href="/payout/method" className="btn v-jelly w-full">Add UPI or bank</Link>{previous()?.startsWith("/rewards/") ? <SoftButton block onClick={() => goBack(router)}>Back to what you were buying</SoftButton> : <SoftButton block onClick={() => backTo(router, "/payout")}>Go to Payout</SoftButton>}</>} />
    );

  const i = FORM.indexOf(step);
  const foot = {
    email: <Cta off={!okEmail(email)} fill={() => setEmail("satish@example.com")} miss={() => email && setTried(true)} onClick={() => go("code")}>Send code</Cta>,
    code: <Cta off={code.length < 6} fill={() => setCode("482913")} onClick={() => { setDemo({ email }); go("pan"); }}>Confirm email</Cta>,
    pan: <Cta off={!okPan(pan)} fill={() => setPan("ABCPS1234K")} miss={() => pan && setTried(true)} onClick={() => go("name")}>Continue</Cta>,
    name: (
      <div className="flex flex-col gap-3">
        <Button block onClick={() => { setDemo({ kyc: "review" }); setStep("review"); }}>Yes, that&apos;s my name</Button>
        <SoftButton block onClick={() => go("pan")}>Use another PAN</SoftButton>
      </div>
    ),
  }[step];

  return (
    <Page title="KYC" foot={foot} onBack={() => (i > 0 && !(step === "pan" && saved) ? go(FORM[i - 1]) : goBack(router))}>
      <div className="flex gap-1.5 px-5 pt-1" role="progressbar" aria-valuemin={1} aria-valuemax={4} aria-valuenow={i + 1} aria-label={`Step ${i + 1} of 4`}>
        {FORM.map((s, n) => <span key={s} className="h-1 flex-1 rounded-full transition-colors duration-300" style={{ background: n <= i ? "var(--ink)" : "color-mix(in srgb, var(--ink) 14%, transparent)" }} />)}
      </div>
      <Steps step={step} dir={dir} className="px-5 pt-8">
        {step === "email" && (
          <>
            <Title h="Your email" p="For payout receipts and tax papers. Nothing else." />
            <Field className="mt-7" type="email" inputMode="email" autoComplete="email" placeholder="you@example.com" value={email} onChange={(e) => { setEmail(e.target.value.trim()); setTried(false); }} error={tried && !okEmail(email) && "Check the address. It should look like you@example.com."} />
          </>
        )}
        {step === "code" && (
          <>
            <Title h="Check your email" p={<>We sent a 6-digit code to <span className="font-semibold text-ink">{email || "satish@example.com"}</span>.</>} />
            <Field className="mt-7" inputMode="numeric" autoComplete="one-time-code" placeholder="6-digit code" value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))} style={{ letterSpacing: code ? ".3em" : undefined }} />
            <div className="mt-2 flex min-h-11 items-center text-[14px] text-muted">
              {left > 0 ? <>Send again in&nbsp;<span className="font-semibold text-ink tnum">0:{String(left).padStart(2, "0")}</span></> : <button onClick={() => { setLeft(30); toast("New code sent"); }} className="py-2 font-semibold text-ink underline underline-offset-4">Send a new code</button>}
            </div>
          </>
        )}
        {step === "pan" && (
          <>
            <Title h="Your PAN" p="The tax department needs it for every payout. We never share it with brands." />
            <Field className="mt-7" autoCapitalize="characters" autoComplete="off" placeholder="ABCDE1234F" value={pan} style={{ letterSpacing: pan ? ".14em" : undefined }}
              onChange={(e) => { setPan(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 10)); setTried(false); }}
              error={tried && !okPan(pan) && "A PAN has 5 letters, 4 numbers, then 1 letter."} help="Use your own PAN. It must match your bank account's name." />
          </>
        )}
        {step === "name" && (
          <>
            <Title h="Is this your name?" p="It's the name on this PAN." />
            <Card className="mt-7 px-5 py-6">
              <div className="text-[24px] font-semibold tracking-[-0.02em]">Satish Kumar</div>
              <div className="mt-1.5 text-[14px] tracking-[.1em] text-muted">{(pan || "ABCPS1234K").replace(/^(.{3}).{5}/, "$1•••••")}</div>
            </Card>
          </>
        )}
      </Steps>
    </Page>
  );
}

function Title({ h, p }: { h: string; p: ReactNode }) {
  return <><h1 className="text-[30px] leading-[1.1] font-semibold tracking-[-0.03em]">{h}</h1><p className="mt-3 text-[15px] leading-[1.45] text-muted">{p}</p></>;
}

/** Off with nothing typed: fills a demo value. Off with something wrong typed: says what's wrong. */
function Cta({ off, fill, miss, onClick, children }: { off: boolean; fill: () => void; miss?: () => unknown; onClick: () => void; children: ReactNode }) {
  return <Button block aria-disabled={off} onClick={() => (off ? miss?.() || fill() : onClick())}>{children} <ArrowRight size={18} /></Button>;
}
