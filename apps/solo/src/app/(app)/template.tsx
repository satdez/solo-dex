"use client";

import { motion } from "motion/react";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { TAB_ROUTES } from "@/components/chrome";
import { EASE_OUT } from "@/components/motion";
import { leaveLanding } from "@/lib/demo";
import { swiped, visit } from "@/lib/nav";

/**
 * Every screen arrives from the side it lives on ("fly, don't teleport"):
 * a tab to the right of the last one slides in from the right; going deeper slides in from the right;
 * coming back up slides in from the left. 240ms, then the wrapper drops its transform and filter
 * so sheets and the tab bar stack normally. A swipe back or the browser's button just appears: the browser may already animate it.
 * Next keeps this template when you move inside a section (/payout to /payout/kyc), so the screen is keyed by path here.
 */
let last: string | null = null;
// Phones: no blur in the slide. A full-screen filter costs a frame or two on mid-range Android.
const coarse = () => typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches;
const depth = (p: string) => p.split("/").filter(Boolean).length;
function direction(prev: string | null, next: string) {
  if (!prev || prev === next) return 0;
  const a = TAB_ROUTES.indexOf(prev);
  const b = TAB_ROUTES.indexOf(next);
  if (a >= 0 && b >= 0) return Math.sign(b - a);
  return depth(next) >= depth(prev) ? 1 : -1;
}

export default function Template({ children }: { children: ReactNode }) {
  const path = usePathname();
  return <Screen key={path} path={path}>{children}</Screen>;
}

function Screen({ path, children }: { path: string; children: ReactNode }) {
  const [dir] = useState(() => {
    leaveLanding(path);
    visit(path);
    return swiped() ? 0 : direction(last, path);
  });
  const [blur] = useState(() => (coarse() ? "blur(0px)" : "blur(3px)"));
  useEffect(() => {
    last = path;
    // the board around a framed phone shows which screen it's on
    if (window.parent !== window) window.parent.postMessage({ soloAt: path }, location.origin);
  }, [path]);
  return (
    <motion.div
      className="absolute inset-0"
      initial={dir === 0 ? false : { opacity: 0, x: dir * 18, filter: blur }}
      animate={{ opacity: 1, x: 0, filter: "blur(0px)", transitionEnd: { filter: "none" } }}
      transition={{ duration: 0.24, ease: EASE_OUT }}
    >
      {children}
    </motion.div>
  );
}
