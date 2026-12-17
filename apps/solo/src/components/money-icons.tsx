/** Two-tone icons for the wallet history filters: a soft fill in the chip's hue, the part that matters drawn solid.
    In and out share one wallet; only the arrow turns round. 24px grid. */
const L = { fill: "none", stroke: "currentColor", strokeWidth: 2.1, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
const SOFT = { fill: "currentColor", opacity: 0.38 };

export function MoneyIcon({ kind, size = 17 }: { kind: "all" | "in" | "out"; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      {kind === "all" ? (
        <>
          <rect x="3" y="4" width="18" height="7" rx="2.4" fill="currentColor" />
          <rect x="3" y="13.5" width="18" height="7" rx="2.4" {...SOFT} />
        </>
      ) : (
        <>
          <path {...SOFT} d="M5.6 10H8v2.6a4 4 0 0 0 8 0V10h2.4A2.6 2.6 0 0 1 21 12.6v5.8a2.6 2.6 0 0 1-2.6 2.6H5.6A2.6 2.6 0 0 1 3 18.4v-5.8A2.6 2.6 0 0 1 5.6 10Z" />
          <path {...L} strokeWidth={2.4} d={kind === "in" ? "M12 3v11.4M7.8 10.4l4.2 4.2 4.2-4.2" : "M12 15V3.4M7.8 7.6 12 3.4l4.2 4.2"} />
        </>
      )}
    </svg>
  );
}
