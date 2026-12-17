import { PITCH_BRANDS, challengeById } from "@/lib/data";
import { offerById } from "@/lib/rewards";

const NAMES: Record<string, string> = {
  "/": "Home", "/challenges": "All challenges", "/submissions": "Submissions", "/notifications": "Notifications", "/help": "Help", "/settings": "Settings", "/onboarding": "Sign up and sign in",
  "/payout": "Payout", "/payout/kyc": "KYC", "/payout/method": "Where to pay you", "/pitch": "Pitch to brands",
  "/profile": "Profile", "/profile/edit": "Edit profile", "/profile/boosts": "Cash boosts", "/profile/refer": "Refer a creator", "/rewards": "Rewards", "/rewards/mine": "What you have",
};
/** What the screen at this path is called, for the board's label. */
export function screenName(path: string) {
  if (NAMES[path]) return NAMES[path];
  const [, section, id, sub] = path.split("/");
  const brand = PITCH_BRANDS.find((b) => b.id === id)?.brand ?? id;
  if (section === "campaign") return sub ? "Submit draft" : challengeById(id).title;
  if (section === "rewards") return offerById(id).title;
  return section === "pitch" ? `Pitch to ${brand}` : `Chat with ${brand}`;
}
