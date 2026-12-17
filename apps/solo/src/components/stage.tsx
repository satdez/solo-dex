"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Phone } from "./phone";

/** Desktop: the phone on a dark backdrop, with the way to the board. Phone-sized windows and framed screens get the bare app. */
export function Stage({ children }: { children: ReactNode }) {
  const [bare, setBare] = useState(true);
  useEffect(() => {
    const decide = () => setBare(document.documentElement.dataset.bare === "1" || window.innerWidth < 520);
    decide();
    window.addEventListener("resize", decide);
    return () => window.removeEventListener("resize", decide);
  }, []);

  if (bare) return <Phone>{children}</Phone>;

  return (
    <div className="relative h-dvh bg-[#08080d] p-6">
      <Phone>{children}</Phone>
      {/* a full load: the board sets its own theme on <html> */}
      {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
      <a href="/" className="absolute top-5 left-5 rounded-full bg-white/6 px-4 py-2 text-[13px] font-medium text-white/85 hover:bg-white/10">← All flows and states</a>
    </div>
  );
}
