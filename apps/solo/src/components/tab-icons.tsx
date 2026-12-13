"use client";

import { motion } from "motion/react";
import { useId } from "react";
import { EASE_OUT } from "./motion";

/**
 * Solo's tab icons. Outline when the tab is closed; when it opens, ink rises up through the shape
 * (a clip rect climbing from the bottom) as the pill lands, and each icon does one small move of its own:
 * Home's door draws in, Submissions deals a card up behind the clip, Payout drops a coin into the wallet.
 * Details on the filled shape are cut out with a mask, so they show the pill through in any theme.
 * Drawn on a 24 grid, 1.9 stroke, round joins.
 */

const LAND = 0.12; // the pill is most of the way there by now
const RISE = { duration: 0.42, ease: EASE_OUT, delay: LAND };
const DROP = { duration: 0.14 };
const STROKE = { fill: "none", stroke: "currentColor", strokeWidth: 1.9, strokeLinecap: "round", strokeLinejoin: "round" } as const;

function useIds() {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  return { clip: `tc${id}`, mask: `tm${id}` };
}

/** The ink level: a rect that climbs from below the icon to cover it. */
function Rise({ id, on }: { id: string; on: boolean }) {
  return (
    <clipPath id={id}>
      <motion.rect x={0} width={24} height={24} initial={false} animate={{ attrY: on ? 0 : 24 }} transition={on ? RISE : DROP} />
    </clipPath>
  );
}

function Frame({ children }: { children: React.ReactNode }) {
  return (
    <svg width={22} height={22} viewBox="0 0 24 24" aria-hidden className="shrink-0 overflow-visible">
      {children}
    </svg>
  );
}

const HOUSE = "M4 10.4 12 4.2l8 6.2v8a1.6 1.6 0 0 1-1.6 1.6H5.6A1.6 1.6 0 0 1 4 18.4Z";
const DOOR = "M9.6 20v-4a2.4 2.4 0 0 1 4.8 0v4";

export function HomeIcon({ on }: { on: boolean }) {
  const { clip, mask } = useIds();
  return (
    <Frame>
      <defs>
        <Rise id={clip} on={on} />
        <mask id={mask} maskUnits="userSpaceOnUse" x={0} y={0} width={24} height={24}>
          <rect width={24} height={24} fill="#fff" />
          <path d={`${DOOR}Z`} fill="#000" />
        </mask>
      </defs>
      <path d={HOUSE} fill="currentColor" clipPath={`url(#${clip})`} mask={`url(#${mask})`} />
      <path d={HOUSE} {...STROKE} />
      {/* the door draws itself in as the house fills */}
      <motion.path
        d={DOOR}
        {...STROKE}
        initial={false}
        animate={on ? { pathLength: [0, 1] } : { pathLength: 1 }}
        transition={on ? { duration: 0.4, ease: EASE_OUT, delay: LAND + 0.08 } : { duration: 0 }}
      />
    </Frame>
  );
}

const CARD = "M4 10.6A2.6 2.6 0 0 1 6.6 8h10.8a2.6 2.6 0 0 1 2.6 2.6v6.8a2.6 2.6 0 0 1-2.6 2.6H6.6A2.6 2.6 0 0 1 4 17.4Z";
const PLAY = "M10.4 11.6v4.8a.6.6 0 0 0 .9.5l3.9-2.4a.6.6 0 0 0 0-1l-3.9-2.4a.6.6 0 0 0-.9.5Z";

export function SubmissionsIcon({ on }: { on: boolean }) {
  const { clip, mask } = useIds();
  return (
    <Frame>
      <defs>
        <Rise id={clip} on={on} />
        <mask id={mask} maskUnits="userSpaceOnUse" x={0} y={0} width={24} height={24}>
          <rect width={24} height={24} fill="#fff" />
          <path d={PLAY} fill="#000" />
        </mask>
      </defs>
      {/* the card behind: dealt up from under the front one */}
      <motion.path
        d="M7 4.8h10"
        {...STROKE}
        initial={false}
        animate={on ? { y: [3.2, 0], opacity: [0, 1] } : { y: 0, opacity: 1 }}
        transition={on ? { duration: 0.42, ease: EASE_OUT, delay: LAND + 0.06 } : { duration: 0 }}
      />
      <path d={CARD} fill="currentColor" clipPath={`url(#${clip})`} mask={`url(#${mask})`} />
      <path d={CARD} {...STROKE} />
      {/* outlined play while closed; once filled, the mask cuts it out instead */}
      <motion.path d={PLAY} {...STROKE} strokeWidth={1.6} initial={false} animate={{ opacity: on ? 0 : 1 }} transition={on ? { duration: 0.1, delay: LAND + 0.1 } : { duration: 0.1 }} />
    </Frame>
  );
}

const WALLET = "M3.6 9.6A2.6 2.6 0 0 1 6.2 7h11.6a2.6 2.6 0 0 1 2.6 2.6v8.8a2.6 2.6 0 0 1-2.6 2.6H6.2a2.6 2.6 0 0 1-2.6-2.6Z";
const CLASP = "M20.4 11.6h-3.6a2.4 2.4 0 0 0 0 4.8h3.6";

export function PayoutIcon({ on }: { on: boolean }) {
  const { clip, mask } = useIds();
  return (
    <Frame>
      <defs>
        <Rise id={clip} on={on} />
        <mask id={mask} maskUnits="userSpaceOnUse" x={0} y={0} width={24} height={24}>
          <rect width={24} height={24} fill="#fff" />
          <path d={`${CLASP}Z`} fill="#000" />
        </mask>
      </defs>
      {/* a coin drops in through the top and disappears behind the wallet */}
      <motion.circle
        cx={12}
        cy={4}
        r={2.4}
        {...STROKE}
        strokeWidth={1.7}
        initial={false}
        animate={on ? { y: [-5, 5], opacity: [0, 1, 1, 0] } : { y: 0, opacity: 0 }}
        transition={on ? { duration: 0.5, ease: [0.5, 0, 0.75, 0], delay: LAND, opacity: { duration: 0.5, times: [0, 0.25, 0.8, 1], delay: LAND } } : { duration: 0 }}
      />
      <path d={WALLET} fill="currentColor" clipPath={`url(#${clip})`} mask={`url(#${mask})`} />
      <path d={WALLET} {...STROKE} />
      <path d={CLASP} {...STROKE} />
      <circle cx={17} cy={14} r={1.05} fill="currentColor" />
    </Frame>
  );
}
