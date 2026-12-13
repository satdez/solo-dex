import { SubmitScreen } from "@/components/submit-screen";
import { CHALLENGES, challengeById } from "@/lib/data";

// Pre-built per challenge (see ../page.tsx). ?step=link is read on the client, in SubmitScreen.
export const generateStaticParams = () => CHALLENGES.map((c) => ({ id: c.id }));

export default async function SubmitPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <SubmitScreen c={challengeById(id)} />;
}
