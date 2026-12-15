"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Tile, type Hue } from "./ui";
import { useIconSrc } from "@/lib/neon-icon";

/** Icon style for module tiles, from <html data-icons> (theme-boot: ?icons=line|studio, then the saved choice). The
 *  gloss-orb style was removed; a saved "orb" (or the board's "neon") reads as studio, which is neon glass in dark mode. */
export type IconStyle = "line" | "studio";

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
      setS(v === "studio" || v === "orb" || v === "neon" ? "studio" : "line");
    };
    read();
    const mo = new MutationObserver(read);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-icons"] });
    return () => mo.disconnect();
  }, []);
  return s;
}

/**
 * A module's icon in the picked style: the line icon on a Vivid tile, or the studio 3D object (neon glass in dark
 * mode). A module with no object falls back to the tile.
 */
export function ModIcon({ obj, line, size = 44, tileHue }: {
  obj?: StudioObj;
  line: ReactNode;
  size?: number;
  tileHue?: Hue;
}) {
  const style = useIconStyle();
  const src = useIconSrc(); // the studio object, or its neon glass stand-in in dark mode (lib/neon-icon.ts)
  if (style === "studio" && obj)
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src(obj, "full")} alt="" width={size} height={size} draggable={false} className="pointer-events-none shrink-0 select-none" style={{ width: size, height: size, objectFit: "contain" }} />;
  return <Tile hue={tileHue} size={size}>{line}</Tile>;
}

