"use client";

import Link from "next/link";
import { Empty, Obj, Page } from "@/components/flow";
import { cx } from "@/components/ui";
import { setDemo, useDemo } from "@/lib/demo";

/** Everything that happened, newest first. Opening one marks it read. */
export default function Notifications() {
  const { notifs } = useDemo();
  const unread = notifs.some((n) => n.unread);
  const read = (id?: string) => setDemo((d) => ({ notifs: d.notifs.map((n) => (!id || n.id === id ? { ...n, unread: false } : n)) }));
  return (
    <Page title="Notifications" right={unread && <button onClick={() => read()} className="h-10 px-1 text-[14px] font-semibold text-muted">Mark read</button>}>
      {notifs.length === 0 ? (
        <Empty obj="calendar" title="You're all caught up" body="Draft replies, views and payouts show up here." action={<Link href="/challenges" className="btn v-jelly">Find a challenge</Link>} />
      ) : (
        <ul className="divide-y divide-line px-5 pt-2">
          {notifs.map((n) => (
            <li key={n.id}>
              <Link href={n.href} onClick={() => read(n.id)} className="flex gap-3.5 py-4">
                <Obj obj={n.obj} size={38} />
                <span className="min-w-0 flex-1">
                  <span className={cx("block text-[15px] leading-snug", n.unread && "font-semibold")}>{n.title}</span>
                  <span className="mt-1 block text-[13px] leading-snug text-muted">{n.body}</span>
                </span>
                <span className="flex flex-col items-end gap-2 text-[12px] text-muted">{n.time}{n.unread && <span className="size-2 rounded-full bg-[var(--v-pink)]" aria-label="Unread" />}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Page>
  );
}
