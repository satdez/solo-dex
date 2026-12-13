"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { orbLight } from "@/vivid/orb-light.js";
import { Tile, type Hue } from "./ui";

/** Icon style for module tiles, from <html data-icons> (theme-boot: ?icons=line|studio|orb, then the saved choice). */
export type IconStyle = "line" | "studio" | "orb";
export type OrbHue = "blue" | "pink" | "lime" | "violet" | "cyan" | "orange" | "sun";

/** The studio 3D objects cut for Solo (public/icons/studio, from apps/sck/scripts/icons, sheet "solo"). */
export type StudioObj =
  | "challenge" | "paid-collab" | "barter-deal" | "open-collab" | "submission" | "wallet" | "withdraw" | "boost"
  | "refer" | "views" | "rank" | "in-review" | "post-live" | "cash-coin" | "invoice-upload" | "verify-ig";

function useIconStyle(): IconStyle {
  // server and first client render agree on "line"; the real style lands right after hydration
  const [s, setS] = useState<IconStyle>("line");
  useEffect(() => {
    const read = () => {
      const v = document.documentElement.dataset.icons;
      setS(v === "studio" || v === "orb" ? v : "line");
    };
    read();
    const mo = new MutationObserver(read);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-icons"] });
    return () => mo.disconnect();
  }, []);
  return s;
}

/**
 * A module's icon in the picked style: the line icon on a Vivid tile, the studio 3D object, or a glass orb
 * (packages/vivid/orb.css) lit by the page's shared light. A style with no art for this module falls back to the tile.
 */
export function ModIcon({ obj, orb, line, size = 44, tileHue }: {
  obj?: StudioObj;
  orb?: OrbHue;
  line: ReactNode;
  size?: number;
  tileHue?: Hue;
}) {
  const style = useIconStyle();
  if (style === "studio" && obj)
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={`/icons/studio/${obj}.png`} alt="" width={size} height={size} draggable={false} className="pointer-events-none shrink-0 select-none" style={{ width: size, height: size, objectFit: "contain" }} />;
  if (style === "orb" && orb) return <GlassOrb hue={orb} size={size}>{line}</GlassOrb>;
  return <Tile hue={tileHue} size={size}>{line}</Tile>;
}

function GlassOrb({ hue, size, children }: { hue: OrbHue; size: number; children: ReactNode }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    orbLight.observe(el);
    return () => orbLight.unobserve(el);
  }, []);
  return (
    <span ref={ref} className="v-orb" data-hue={hue} aria-hidden style={{ "--orb-size": `${size}px`, fontSize: size } as CSSProperties}>
      <span className="v-orb__light" />
      <span className="v-orb__rim" />
      {/* the line icon, drawn bolder so it reads as a frosted glyph */}
      <span className="v-orb__glyph [&_svg]:!size-full [&_svg]:[stroke-width:2.4]">{children}</span>
    </span>
  );
}
