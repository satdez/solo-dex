"use client";

import { useEffect, useRef, type HTMLAttributes, type RefObject } from "react";
import { cx } from "./ui";

/**
 * A row you swipe sideways: chips or cards. It fades into the page at whichever end has more to see, so the row sits inside
 * its section instead of spilling off the screen. At its first and last item that end is clear. Use this for every such row.
 */
export function Rail({ rail, className, ...rest }: HTMLAttributes<HTMLDivElement> & { rail?: RefObject<HTMLDivElement | null> }) {
  const own = useRef<HTMLDivElement>(null);
  const ref = rail ?? own;
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // straight on the element: no render while swiping
    const read = () => {
      const left = el.scrollLeft, more = el.scrollWidth - el.clientWidth - left;
      el.toggleAttribute("data-before", left > 4);
      el.toggleAttribute("data-after", more > 4);
    };
    read();
    el.addEventListener("scroll", read, { passive: true });
    const ro = new ResizeObserver(read);
    ro.observe(el);
    for (const c of el.children) ro.observe(c);
    return () => { el.removeEventListener("scroll", read); ro.disconnect(); };
  }, [ref]);
  return <div {...rest} ref={ref} className={cx("rail no-scrollbar flex overflow-x-auto px-5", className)} />;
}
