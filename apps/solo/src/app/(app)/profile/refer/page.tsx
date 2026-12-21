"use client";

import type { CSSProperties } from "react";
import { Check, Copy, Share2 } from "@/components/icons";
import { Empty, Obj, Page, Rows, Status } from "@/components/flow";
import { StepList, shareLink } from "@/components/kit";
import { SwapIcon, useCopied } from "@/components/motion";
import { Avatar, Button, Hero, SectionTitle } from "@/components/ui";
import { useDemo } from "@/lib/demo";

export default function Refer() {
  const { handle, referrals } = useDemo();
  const { copied, copy } = useCopied();
  const code = `${handle.split(/\W/)[0].slice(0, 8).toUpperCase()}26`;
  return (
    <Page title="Refer a creator">
      <div className="px-5 pt-3">
        <Hero className="p-5" style={{ "--aura-x": "82%", "--aura-y": "20%" } as CSSProperties}>
          <Obj obj="refer" size={84} className="-ml-1" />
          <h1 className="mt-4 text-[26px] leading-[1.1] font-semibold tracking-[-0.03em]">You both get a cash boost</h1>
          <p className="mt-2 text-[14px] leading-[1.45] text-muted">When a creator joins with your code and gets their first post live.</p>
          <button onClick={() => copy(code)} aria-label={copied ? "Copied" : `Copy code ${code}`} className="mt-5 flex h-14 w-full items-center justify-between rounded-[18px] bg-white/[.05] px-4 shadow-[inset_0_0_0_1px_rgb(255_255_255/.12)]">
            <span className="text-[19px] font-semibold tracking-[.12em]">{code}</span>
            <SwapIcon on={copied} a={<Copy size={19} />} b={<Check size={19} />} />
          </button>
          <Button block className="mt-3" onClick={() => shareLink({ title: "Join me on Solo", text: `Brands pay creators on Solo. Use my code ${code} and we both get a cash boost.`, url: `${window.location.origin}/onboarding?ref=${code}` })}><Share2 size={17} /> Share your code</Button>
        </Hero>
      </div>
      <SectionTitle>Who joined</SectionTitle>
      {referrals.length === 0 ? <Empty obj="refer" title="Nobody yet" body="Creators who join with your code show up here." /> : (
        <div className="px-5">
          <Rows>
            {referrals.map((r) => (
              <div key={r.name} className="flex items-center gap-3 px-4 py-3">
                <Avatar src={r.avatar} size={40} />
                <span className="min-w-0 flex-1 truncate text-[15px] font-semibold">@{r.name}</span>
                <Status tone={r.state === "posted" ? "good" : "warn"}>{r.state === "posted" ? "Boost earned" : "Yet to post"}</Status>
              </div>
            ))}
          </Rows>
        </div>
      )}
      <SectionTitle>How it works</SectionTitle>
      <div className="px-5">
        <StepList steps={[
          { title: "Share your code", body: "Send it to a creator who isn't on Solo yet." },
          { title: "They join and post", body: "Their first post has to go live on a challenge." },
          { title: "You both get a boost", body: "Use it on any challenge for 25% more." },
        ]} />
      </div>
    </Page>
  );
}
