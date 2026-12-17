"use client";
import { useEffect, useRef, useState } from "react";
import { BOLT } from "@/components/scratch";
import "@/app/live-bolt.css";

/** The "live" mark before Live challenges: just the Solo bolt, which flickers like a spark every few seconds.
 *  Only runs while on screen; still with reduced motion. */
export function LiveBolt() {
  const el = useRef<HTMLSpanElement>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const node = el.current;
    if (!node) return;
    const io = new IntersectionObserver(([e]) => setOn(e.isIntersecting));
    io.observe(node);
    return () => io.disconnect();
  }, []);
  return (
    <span ref={el} className="live-bolt" data-on={on || undefined} aria-hidden>
      <svg viewBox="49 17 22 28"><path d={BOLT} /></svg>
    </span>
  );
}
