import localFont from "next/font/local";
import { Anton, Geist, Gloock, Instrument_Serif, Inter_Tight, JetBrains_Mono, Michroma } from "next/font/google";

// Gilroy (licensed files, from the sck project). Regular 400 and SemiBold 600 only.
const gilroy = localFont({
  src: [
    { path: "./fonts/Gilroy-Regular.ttf", weight: "400", style: "normal" },
    { path: "./fonts/Gilroy-Italic.ttf", weight: "400", style: "italic" },
    { path: "./fonts/Gilroy-SemiBold.ttf", weight: "600", style: "normal" },
    { path: "./fonts/Gilroy-SemiBoldItalic.ttf", weight: "600", style: "italic" },
  ],
  variable: "--font-gilroy",
  display: "swap",
});

// display serif for big numbers (Vivid .v-display reads --font-display). Gloock has one weight: 400.
const gloock = Gloock({ subsets: ["latin", "latin-ext"], weight: "400", variable: "--font-display", display: "swap" });

// Variation B's faces (app/b.css swaps them in under html[data-v=b]): a neutral grotesque for the UI and an
// editorial serif for big numbers, the pairing European and US product studios reach for. Gilroy is the default of
// Indian startup UI, which is part of why A reads as local.
const geist = Geist({ subsets: ["latin"], variable: "--font-geist", display: "swap" });
const interTight = Inter_Tight({ subsets: ["latin"], variable: "--font-inter-tight", display: "swap" });
const instrument = Instrument_Serif({ subsets: ["latin"], weight: "400", style: ["normal", "italic"], variable: "--font-instrument", display: "swap" });

// the card garage's game-style labels (condensed caps), and a mono option for the name on the card
const anton = Anton({ subsets: ["latin"], weight: "400", variable: "--font-game", display: "swap" });
// wide, machined letterforms for the card garage title, like the engraving on a watch case or a car badge
const michroma = Michroma({ subsets: ["latin"], weight: "400", variable: "--font-machine", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], weight: ["500", "700"], variable: "--font-mono-card", display: "swap" });

export const fontVars = [gilroy, gloock, geist, interTight, instrument, anton, michroma, mono].map((f) => f.variable).join(" ");
