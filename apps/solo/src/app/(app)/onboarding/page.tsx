"use client";

import { useRouter } from "next/navigation";
import { useState, type CSSProperties, type ReactNode } from "react";
import { ArrowLeft, ArrowRight, AtSign, Check, ChevronDown, Languages, ShieldCheck, Zap } from "lucide-react";
import { CopyButton, MotionSheet, Steps } from "@/components/motion";
import { AnimatePresence } from "motion/react";
import { Button, Card, Coin, Instagram, SoftButton, Tile, cx } from "@/components/ui";
import { ME } from "@/lib/data";

type Step = "phone" | "otp" | "ig" | "confirm" | "verify" | "invite";
const ORDER: Step[] = ["phone", "otp", "ig", "confirm", "verify", "invite"];

/** Figma Flow-app onboarding: mobile → OTP → IG handle → confirm → verify (emojis in bio) → invite code → Home. */
export default function Onboarding() {
  const router = useRouter();
  const [step, setStep] = useState<Step>("phone");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [ig, setIg] = useState("");
  const [code, setCode] = useState("");
  const [dir, setDir] = useState(1);
  const next = () => {
    setDir(1);
    const i = ORDER.indexOf(step);
    if (i === ORDER.length - 1) router.push("/");
    else setStep(ORDER[i + 1]);
  };
  const back = () => {
    setDir(-1);
    const i = ORDER.indexOf(step);
    if (i > 0) setStep(ORDER[step === "verify" ? i - 2 : i - 1]);
  };

  return (
    <div
      className={cx("onb absolute inset-0 flex flex-col overflow-hidden", step === "phone" && "v-aura v-aura-live j-brand !rounded-none")}
      style={{ paddingTop: "var(--safe-top)", ...(step === "phone" ? AURA_FULL : {}) }}
    >

      <div className="relative z-10 flex h-[52px] items-center justify-between px-5">
        {step === "phone" ? (
          <span className="text-[24px] font-semibold tracking-[-0.04em]">solo<span className="text-brand">.</span></span>
        ) : (
          <button onClick={back} aria-label="Back" className="grid size-10 place-items-center rounded-full">
            <ArrowLeft size={22} />
          </button>
        )}
        {step === "phone" && (
          <span className="lang-toggle flex items-center gap-1 border-b border-ink text-[13px] font-semibold"><Languages size={14} /> hindi</span>
        )}
        {step === "verify" && (
          <span className="chip v-chip !h-8 !text-[12px]"><Zap size={12} className="text-brand" fill="currentColor" /> It takes only 30 seconds</span>
        )}
        {step === "invite" && (
          <button onClick={() => router.push("/")} className="chip v-chip !h-8 !text-[12px]">Skip <ArrowRight size={12} /></button>
        )}
      </div>

      <div className="relative z-10 flex flex-1 flex-col">
      <Steps step={step === "confirm" ? "ig" : step} dir={dir} className="flex flex-1 flex-col px-5">
        {step === "phone" && (
          <>
            <div className="flex-1" />
            <div className="text-[22px] font-semibold">You slay.</div>
            <div className="text-[44px] leading-[1] font-semibold tracking-[-0.03em]">
              We&apos;ll <span className="candy v-candy-text">pay.</span>
            </div>
            <Field className="mt-8">
              <span className="flex items-center gap-1 border-r border-line pr-3 text-[15px] font-semibold">(IN) +91 <ChevronDown size={14} /></span>
              <input inputMode="numeric" value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))} placeholder="Enter mobile number" className="h-14 flex-1 bg-transparent pl-3 text-[16px] outline-none placeholder:text-muted" />
            </Field>
            <label className="mt-4 flex items-start gap-3 text-[13px] text-muted">
              <span className="check v-jelly j-lime mt-0.5 grid size-5 shrink-0 place-items-center rounded-[6px]"><Check size={13} strokeWidth={3} /></span>
              I agree to receive communication on WhatsApp from Solo.
            </label>
            <Cta disabled={phone.length < 10} onClick={next} fill={() => setPhone("9876543210")}>Continue</Cta>
          </>
        )}

        {step === "otp" && (
          <>
            <div className="flex justify-center pt-2 pb-8">
              <Card hue="pink" className="w-[86%] rotate-[-3deg] p-4">
                <div className="text-[12px] text-muted">Current views:</div>
                <div className="v-display text-[26px] font-semibold tnum">1,36,316</div>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  {[["5k views", "3,550"], ["250k views", "10,000"]].map(([a, b]) => (
                    <div key={a} className="rounded-xl bg-black/25 p-2.5">
                      <div className="text-[12px] text-muted">{a}</div>
                      <div className="flex items-center gap-1 text-[17px] font-semibold"><Coin size={14} /> {b}</div>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
            <h1 className="text-[28px] font-semibold tracking-[-0.02em]">Enter OTP</h1>
            <p className="mt-1 text-[14px] text-muted">enter the otp sent to +91-{phone || "9876543210"}</p>
            <div className="mt-6 grid grid-cols-4 gap-3">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className={cx("otp v-card grid h-16 place-items-center text-[26px] font-semibold", otp.length === i && "focus")}>
                  {otp[i] ?? ""}
                </div>
              ))}
            </div>
            <input autoFocus inputMode="numeric" value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 4))} className="absolute size-0 opacity-0" aria-label="OTP" />
            <div className="mt-4 flex justify-between text-[13px]">
              <span className="text-muted">Didn&apos;t receive OTP?</span>
              <span className="border-b border-ink font-semibold">Resend OTP</span>
            </div>
            <div className="flex-1" />
            <Cta disabled={otp.length < 4} onClick={next} fill={() => setOtp("2222")}>Verify</Cta>
          </>
        )}

        {(step === "ig" || step === "confirm") && (
          <>
            <h1 className="pt-6 text-[32px] leading-[1.1] font-semibold tracking-[-0.03em]">
              What&apos;s your <span className="candy v-candy-text j-pink">@ instagram</span> <Instagram className="inline" size={26} />
            </h1>
            <Field className="mt-8">
              <AtSign size={18} className="text-muted" />
              <input value={ig} onChange={(e) => setIg(e.target.value.replace(/\s/g, ""))} placeholder="Enter your username" className="h-14 flex-1 bg-transparent pl-3 text-[16px] outline-none placeholder:text-muted" />
            </Field>
            <div className="flex-1" />
            <Cta disabled={!ig} onClick={next} fill={() => setIg(ME.handle)}>Find me</Cta>
          </>
        )}

        {step === "verify" && (
          <>
            <span className="mt-4 inline-flex w-fit items-center gap-1.5 text-[13px] font-semibold text-brand"><ShieldCheck size={16} /> Verify your instagram account</span>
            <h1 className="mt-3 text-[30px] leading-[1.1] font-semibold tracking-[-0.03em]">Paste the emojis in your instagram bio.</h1>
            <div className="dashed v-card relative mt-6 p-5 text-[30px] tracking-[.15em]">
              💰🚀✅🥑👀⚡
              <CopyButton text="💰🚀✅🥑👀⚡" className="btn-soft v-soft btn-sm absolute right-2 bottom-2 !h-9 min-w-[88px] !text-[12px]" />
            </div>
            <div className="my-6 h-px bg-line" />
            <div className="flex flex-col gap-4 text-[14px] text-muted">
              {[
                "Solo only allows verified creators to join and earn cash in challenges.",
                "To verify your account, copy and paste emojis above in your instagram bio.",
                "Once done, come back to the app and click verify account!",
              ].map((t, i) => (
                <p key={t} className="flex gap-3">
                  <Tile size={26}><span className="text-[12px] font-semibold">{i + 1}</span></Tile>
                  {t}
                </p>
              ))}
            </div>
            <div className="flex-1" />
            <Cta onClick={next}>Verify account</Cta>
          </>
        )}

        {step === "invite" && (
          <>
            <h1 className="pt-10 text-[32px] leading-[1.1] font-semibold tracking-[-0.03em]">
              Did someone invite you to <span className="candy v-candy-text">Solo?</span>
            </h1>
            <p className="mt-2 text-[14px] text-muted">Enter your referral code below</p>
            <Field className="mt-8">
              <input value={code} onChange={(e) => setCode(e.target.value.toUpperCase().slice(0, 8))} placeholder="XYZMNOTR" className="h-14 flex-1 bg-transparent text-[18px] tracking-[.2em] outline-none placeholder:text-muted" />
            </Field>
            <div className="flex-1" />
            <Cta disabled={code.length < 4} onClick={next} fill={() => setCode("SATISH24")}>Let&apos;s go</Cta>
          </>
        )}
      </Steps>
      </div>

      <AnimatePresence>
      {step === "confirm" && (
        <MotionSheet key="confirm" label="Confirm your account" onClose={() => { setDir(-1); setStep("ig"); }} className="sheet sheet-modal v-glass w-full rounded-t-[28px] px-5 pt-3 pb-12">
            <div className="mx-auto mb-5 h-1 w-10 rounded-full bg-faint" />
            <div className="text-[24px] font-semibold">Confirm your account.</div>
            <Card className="mt-5 flex items-center gap-4 p-4">
              <div className="relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={ME.avatar} alt="" className="size-16 rounded-full object-cover" />
                <span className="absolute -right-1 -bottom-1 grid size-6 place-items-center rounded-full bg-white text-black"><Instagram size={14} /></span>
              </div>
              <div>
                <div className="text-[16px] font-semibold">{ig || ME.handle}</div>
                <div className="mt-1 flex gap-3 text-[12px] text-muted">
                  <span><b className="text-ink">{ME.ig.posts}</b> posts</span>
                  <span><b className="text-ink">{ME.ig.followers}</b> followers</span>
                  <span><b className="text-ink">{ME.ig.following}</b> following</span>
                </div>
              </div>
            </Card>
            <Button block className="mt-6" onClick={next}>Yes</Button>
            <SoftButton block className="mt-3" onClick={() => { setDir(-1); setStep("ig"); }}>No, that&apos;s not</SoftButton>
        </MotionSheet>
      )}
      </AnimatePresence>
    </div>
  );
}

function Field({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cx("field v-card flex items-center px-4", className)}>{children}</div>;
}

/** Primary CTA pinned to the bottom. Tapping it while disabled fills a demo value, so the prototype can be clicked straight through. */
function Cta({ disabled, onClick, fill, children }: { disabled?: boolean; onClick: () => void; fill?: () => void; children: ReactNode }) {
  return (
    <div className="pt-6 pb-12">
      <Button block aria-disabled={disabled} onClick={() => (disabled ? fill?.() : onClick())} className={cx(disabled && "cta-off")}>
        {children} <ArrowRight size={18} />
      </Button>
    </div>
  );
}

/** Vivid first screen: the whole phone is lit (one big light high, its partner low-left; a heavy scrim under the form). */
const AURA_FULL = {
  "--aura-x": "70%",
  "--aura-y": "30%",
  "--aura-x2": "24%",
  "--aura-y2": "46%",
  "--aura-scrim": ".9",
} as CSSProperties;
