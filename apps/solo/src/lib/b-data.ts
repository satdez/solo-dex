/** Demo data only Variation B shows: challenges that open soon. Covers are stand-ins until the Gemini posters
 *  (docs/gemini-asset-prompts.md) come back; brands without a logo file get a lettered mark. */
export type Upcoming = {
  id: string;
  brand: string;
  logo?: string;
  title: string;
  cover: string;
  opens: string;
  /** days until it opens, for sorting and the countdown */
  inDays: number;
  pays: number;
  formats: string[];
};

export const UPCOMING: Upcoming[] = [
  { id: "philips-one", brand: "Philips", title: "Philips · Ready in 60 seconds", cover: "/demo/work/headphones.jpg", opens: "Mon 23 Dec", inDays: 3, pays: 12000, formats: ["instagram reels", "face"] },
  { id: "boat-airdopes", brand: "boAt", logo: "/demo/brands/boat.png", title: "boAt · Sound of your commute", cover: "/demo/work/earbuds.jpg", opens: "Mon 23 Dec", inDays: 3, pays: 8000, formats: ["instagram reels", "no face"] },
  { id: "wildcraft-weekend-up", brand: "Wildcraft", logo: "/demo/brands/wildcraft.png", title: "Wildcraft · Packed for the weekend", cover: "/demo/work/backpack.jpg", opens: "Fri 27 Dec", inDays: 7, pays: 6500, formats: ["instagram reels", "no face"] },
  { id: "hue-desk", brand: "Hue Lights", logo: "/demo/brands/hue.png", title: "Hue Lights · Night desk", cover: "/demo/work/desk.jpg", opens: "Mon 30 Dec", inDays: 10, pays: 9000, formats: ["instagram reels", "face"] },
];
