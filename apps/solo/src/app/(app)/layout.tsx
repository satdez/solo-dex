import { Stage } from "@/components/stage";
import { SystemGate } from "@/components/system-gate";
import { Toaster } from "@/components/kit";
import { MotionConfig } from "motion/react";

/** The tab bar lives here (in SystemGate), outside the page, so it stays put while screens change and its pill can travel. */
export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <Stage>
        <SystemGate>{children}</SystemGate>
        <Toaster />
      </Stage>
    </MotionConfig>
  );
}
