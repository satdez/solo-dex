import { Stage } from "@/components/stage";
import { TabBar } from "@/components/chrome";
import { Toaster } from "@/components/kit";
import { MotionConfig } from "motion/react";

/** The tab bar lives here, outside the page, so it stays put while screens change and its pill can travel. */
export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <Stage>
        {children}
        <TabBar />
        <Toaster />
      </Stage>
    </MotionConfig>
  );
}
