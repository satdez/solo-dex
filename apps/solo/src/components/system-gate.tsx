"use client";

import { startAt } from "@/lib/nav";
import { usePathname, useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { CloudOff, Download, TriangleAlert, Wrench } from "@/components/icons";
import { setDemo, useDemo } from "@/lib/demo";
import { TabBar } from "./chrome";
import { Outcome, ScreenSkeleton } from "./flow";
import { Button, SoftButton } from "./ui";

/** Whole-app states: loading keeps the tab bar, anything that stops you covers the screen until it's sorted. */
export function SystemGate({ children }: { children: ReactNode }) {
  const { system } = useDemo();
  const path = usePathname();
  const router = useRouter();
  const ok = () => setDemo({ system: "ok" });
  const retry = <Button block onClick={ok}>Try again</Button>;
  if (system === "ok") return <>{children}<TabBar /></>;
  if (system === "loading") return <><ScreenSkeleton kind={path === "/" ? "stage" : path === "/payout" ? "money" : "list"} /><TabBar /></>;
  return {
    offline: <Outcome bar={false} tone="muted" icon={CloudOff} title="You're offline" body="Check your internet. Your drafts are saved on this phone." actions={retry} />,
    error: <Outcome bar={false} tone="bad" icon={TriangleAlert} title="Something went wrong" body="It's on our side. Your money and drafts are safe." actions={<>{retry}<SoftButton block onClick={() => { ok(); router.push("/help"); }}>Get help</SoftButton></>} />,
    maintenance: <Outcome bar={false} tone="warn" icon={Wrench} title="Back at 2:00 am" body="We're making Solo better. Payouts already on their way aren't affected." actions={<Button block onClick={ok}>Check again</Button>} />,
    update: <Outcome bar={false} tone="next" icon={Download} title="Time to update Solo" body="This version no longer works. The new one takes under a minute." actions={<Button block onClick={ok}>Update</Button>} />,
    expired: <Outcome bar={false} tone="muted" obj="verify-ig" title="Please sign in again" body="You've been away for a while, so we signed you out to keep your money safe." actions={<Button block onClick={() => { startAt(router, "/onboarding"); ok(); }}>Sign in</Button>} />,
  }[system];
}
