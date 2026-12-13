"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, CheckCircle2, CloudUpload, Hourglass, Link2, Play, Plus } from "lucide-react";
import { Scroll, TopBar } from "./chrome";
import { Button, Card, Hero, IconTile } from "./ui";
import type { Challenge } from "@/lib/data";

type Step = "draft" | "drafted" | "link" | "linked";

/** Figma: Submit draft → (36h review) → Add post link → Link submitted. */
export function SubmitScreen({ c }: { c: Challenge }) {
  const [step, setStep] = useState<Step>("draft");
  // ?step=link jumps straight to the link step (read here so the page itself stays static)
  useEffect(() => {
    if (new URLSearchParams(location.search).get("step") === "link") setStep("link");
  }, []);
  const [picked, setPicked] = useState(false);
  const [caption, setCaption] = useState("");
  const [url, setUrl] = useState("");

  if (step === "drafted" || step === "linked") {
    const linked = step === "linked";
    return (
      <div className="absolute inset-0 flex flex-col">
        <TopBar title={linked ? "Add post link" : "Submit draft"} />
        <div className="flex flex-1 flex-col items-center justify-center gap-5 px-8 text-center">
          <div className="relative">
            <div className="vivid-only">
              <Hero live hue={linked ? "brand" : "sun"} className="grid size-[120px] place-items-center !rounded-full">
                {linked ? <CheckCircle2 size={46} strokeWidth={1.8} /> : <Hourglass size={42} strokeWidth={1.8} />}
              </Hero>
            </div>
            <div className="classic-only grid size-24 place-items-center rounded-full bg-brand text-[#131313]">
              {linked ? <CheckCircle2 size={44} /> : <Hourglass size={40} />}
            </div>
          </div>
          <h1 className="text-[28px] leading-tight font-semibold tracking-[-0.02em]">
            {linked ? (
              <>Your post is <span className="candy v-candy-text">live!</span></>
            ) : (
              <>Draft sent for <span className="candy v-candy-text">review!</span></>
            )}
          </h1>
          <p className="text-[15px] text-muted">
            {linked
              ? "We'll track views every 4 hours. Rewards unlock as you cross each milestone."
              : "The Solo team will approve it within 36 hours. We'll ping you here and on WhatsApp."}
          </p>
        </div>
        <div className="px-5 pb-12">
          <Link href={`/campaign/${c.id}`} className="btn v-jelly w-full">
            Back to challenge
          </Link>
        </div>
      </div>
    );
  }

  if (step === "link") {
    return (
      <div className="absolute inset-0 flex flex-col">
        <TopBar title="Add post link" />
        <div className="flex-1 px-5 pt-6">
          <h1 className="text-[26px] leading-tight font-semibold tracking-[-0.02em]">
            Draft approved 🎉<br />
            <span className="text-muted">Post it, then paste the link.</span>
          </h1>
          <label className="mt-8 block text-[13px] font-semibold text-muted">Instagram post link</label>
          <Card className="mt-2 flex items-center gap-3 px-4 py-1">
            <Link2 size={18} className="text-muted" />
            <input
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://www.instagram.com/reel/…"
              className="h-12 flex-1 bg-transparent text-[15px] outline-none placeholder:text-muted"
            />
            {!url && (
              <button onClick={() => setUrl("https://www.instagram.com/reel/C9xk2Lp")} className="btn-soft v-soft btn-sm !h-8 !text-[12px]">
                Paste
              </button>
            )}
          </Card>
          <div className="mt-6 flex flex-col gap-4 text-[14px] text-muted">
            <Hint icon={<CheckCircle2 size={16} />}>Post from your verified account @{"satish.makes"}</Hint>
            <Hint icon={<CheckCircle2 size={16} />}>Use the caption and mentions from the brief</Hint>
            <Hint icon={<CheckCircle2 size={16} />}>Keep the post live for at least 30 days</Hint>
          </div>
        </div>
        <div className="px-5 pb-12">
          <Button block disabled={!url} aria-disabled={!url} onClick={() => setStep("linked")} className="disabled:opacity-40">
            Submit link <ArrowRight size={18} />
          </Button>
        </div>
      </div>
    );
  }

  return (
    <>
      <Scroll bottom={130}>
        <TopBar title="Submit draft" />
        <div className="flex justify-center pt-4">
          <button onClick={() => setPicked(true)} className="relative h-[250px] w-[160px] overflow-hidden rounded-[var(--r-card)]">
            {picked ? (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={c.cover} alt="" className="size-full object-cover" />
                <span className="absolute top-1/2 left-1/2 grid size-11 -translate-1/2 place-items-center rounded-full border-2 border-white text-white">
                  <Play size={16} fill="currentColor" />
                </span>
              </>
            ) : (
              <Card className="flex size-full flex-col items-center justify-center gap-3">
                <IconTile icon={Plus} size={56} />
                <span className="text-[13px] font-semibold">Pick your video</span>
                <span className="text-[12px] text-muted">9:16 · up to 90 sec</span>
              </Card>
            )}
          </button>
        </div>
        <div className="px-5 pt-6">
          <Card className="p-1">
            <textarea
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Type the post caption you plan to use here..."
              className="h-[110px] w-full resize-none bg-transparent p-3 text-[15px] outline-none placeholder:text-muted"
            />
          </Card>
        </div>
        <div className="my-7 h-px bg-line" />
        <div className="flex flex-col gap-5 px-5 text-[14px]">
          <Hint icon={<Hourglass size={16} />}>Once the draft is submitted, the Solo team will approve it within 36 hours.</Hint>
          <Hint icon={<CloudUpload size={16} />}>Once approved, post it on your verified Instagram account and share the post link on the app.</Hint>
        </div>
      </Scroll>
      <div className="absolute inset-x-5 bottom-12 z-20">
        <Button block disabled={!picked} onClick={() => setStep("drafted")} className="disabled:opacity-40">
          Submit content <ArrowRight size={18} />
        </Button>
      </div>
    </>
  );
}

function Hint({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <p className="flex gap-3">
      <span className="mt-0.5 shrink-0">{icon}</span>
      <span>{children}</span>
    </p>
  );
}
