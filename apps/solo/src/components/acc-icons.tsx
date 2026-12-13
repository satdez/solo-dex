"use client";

/** Custom line icons for the campaign accordions. Each redraws itself when its section opens or closes
    (the accordion sets data-open; motion lives in campaign.css under .acc-ico). 24px grid, 1.8 stroke. */
export type AccKind = "about" | "dos" | "donts" | "payment" | "brand";

const P = { fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

export function AccIcon({ kind, size = 20 }: { kind: AccKind; size?: number }) {
  return (
    <svg className={`acc-ico acc-${kind}`} width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      {kind === "about" && (
        <g>
          <path {...P} d="M12 3c.8 5.5 3.5 8.2 9 9-5.5.8-8.2 3.5-9 9-.8-5.5-3.5-8.2-9-9 5.5-.8 8.2-3.5 9-9Z" />
          <circle cx="19" cy="5" r="1.3" fill="currentColor" className="acc-pop" />
        </g>
      )}
      {kind === "dos" && (
        <>
          <path {...P} strokeWidth={2.6} className="acc-draw" pathLength={1} d="M5 12.6l4.6 4.6L19 7.4" />
        </>
      )}
      {kind === "donts" && (
        <>
          <path {...P} strokeWidth={2.6} className="acc-draw" pathLength={1} d="M6.5 6.5l11 11" />
          <path {...P} strokeWidth={2.6} className="acc-draw acc-d2" pathLength={1} d="M17.5 6.5l-11 11" />
        </>
      )}
      {kind === "payment" && (
        <>
          <circle {...P} cx="12" cy="12" r="9" />
          <path {...P} strokeWidth={2} d="M9 8.5h6M9 11h6M10 8.5c3.4 0 3.4 4.5-.3 4.5l4.3 3.5" />
        </>
      )}
      {kind === "brand" && (
        <>
          <path {...P} d="M5 11v8.5h14V11" opacity=".55" />
          <path {...P} className="acc-draw" pathLength={1} d="M3.5 10.5 5.5 5h13l2 5.5c0 1.3-1.1 2.2-2.4 2.2s-2.3-.9-2.3-2.2c0 1.3-1.1 2.2-2.4 2.2S11 11.8 11 10.5c0 1.3-1.1 2.2-2.4 2.2s-2.3-.9-2.3-2.2c0 1.3-1.1 2.2-2.4 2.2" />
          <path {...P} d="M10 19.5V15h4v4.5" />
        </>
      )}
    </svg>
  );
}
