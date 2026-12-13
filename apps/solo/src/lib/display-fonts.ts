// Display face for big numbers (Vivid .v-display): Gloock, chosen 2026-12-12 from 14 serifs on trial.
// "sans" turns it off (Gilroy only), for comparing from the shake sheet. Saved as localStorage "solo-display".

export type DisplayFont = { id: string; label: string };

export const DISPLAY_FONTS: DisplayFont[] = [
  { id: "serif", label: "Gloock" },
  { id: "sans", label: "Gilroy only" },
];

export const DEFAULT_DISPLAY = "serif";
