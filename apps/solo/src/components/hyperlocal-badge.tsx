/* eslint-disable @next/next/no-img-element */
import "@/app/stage-coin.css";
/** Home stage artwork for the Hyperlocal slide: Hyperlocal's own poster in miniature (its layers copied from
 *  apps/hyperlocal/public/poster). One paint ring drifts slowly round the
 *  HYPER LOCAL wordmark (no core disc: it sits straight on the banner), the way the poster closes Hyperlocal's feed. */
export function HyperlocalBadge() {
  return (
    <div className="hl-badge relative size-full translate-x-[-8px] translate-y-[10px]">
      <img src="/hyperlocal/ring-outer.webp" alt="" draggable={false} className="hl-badge-ring absolute -inset-[14%] size-[128%] max-w-none" />
      <img src="/hyperlocal/wordmark.webp" alt="" draggable={false} className="absolute top-1/2 left-1/2 w-[50%] -translate-x-1/2 -translate-y-1/2 drop-shadow-[0_3px_6px_rgb(0_0_0/.25)]" />
    </div>
  );
}
