import { ChallengeScreen } from "@/components/challenge-screen";
import { CHALLENGES, SOON_CHALLENGES } from "@/lib/data";

// Pre-built for every challenge, so a card tap opens a static page Next has already prefetched: no server round trip.
// (?tab=leaderboard is read on the client, in ChallengeScreen, so it doesn't make the route dynamic.)
export const generateStaticParams = () => [...CHALLENGES, ...SOON_CHALLENGES].map((c) => ({ id: c.id }));

export default async function ChallengePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ChallengeScreen id={id} />;
}
