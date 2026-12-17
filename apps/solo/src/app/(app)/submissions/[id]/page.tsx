"use client";

import { swapTo } from "@/lib/nav";
import { useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { ChatScreen } from "@/components/chat-screen";
import { useDemo } from "@/lib/demo";

export default function Thread() {
  const { id } = useParams<{ id: string }>();
  const { collabs, name } = useDemo();
  const router = useRouter();
  const collab = collabs.find((c) => c.id === id);
  // no chat with this brand yet: start with a pitch
  useEffect(() => { if (!collab) swapTo(router, `/pitch/${id}`); }, [collab, id, router]);
  return collab ? <ChatScreen key={id} c={collab} name={name} /> : null;
}
