"use client";

import Link from "next/link";
import { Compass } from "@/components/icons";
import { Outcome } from "@/components/flow";
import { Stage } from "@/components/stage";

/** A link that leads nowhere still gets a Solo screen and a way on. */
export default function NotFound() {
  return (
    <Stage>
      <Outcome bar={false} tone="muted" icon={Compass} title="This page isn't here" body="The link may be old, or the challenge has closed." actions={<Link href="/?app=1" className="btn v-jelly w-full">Go to Home</Link>} />
    </Stage>
  );
}
