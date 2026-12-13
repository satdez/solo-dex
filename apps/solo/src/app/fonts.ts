import localFont from "next/font/local";
import { Gloock } from "next/font/google";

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

export const fontVars = [gilroy, gloock].map((f) => f.variable).join(" ");
