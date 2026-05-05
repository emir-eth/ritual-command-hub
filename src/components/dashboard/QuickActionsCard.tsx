"use client";

import Link from "next/link";
import { Card } from "@/components/ui";

const ACTIONS = [
  { href: "/gm", label: "GM / GN", hint: "Counters on-chain" },
  { href: "/wen", label: "Wen / gRitual", hint: "Wen taps" },
  { href: "/guestbook", label: "Guestbook", hint: "Leave a message" },
  { href: "/deploy", label: "Deploy", hint: "New contract" },
  { href: "/ai", label: "AI Action", hint: "Log a prompt" },
  { href: "/inspector", label: "Inspector", hint: "Peek reads" },
  { href: "/card", label: "Share Card", hint: "Link preview" },
  { href: "/activity", label: "Activity", hint: "Live feed" },
  { href: "/profile", label: "Profile", hint: "Your recent txs" },
] as const;

export function QuickActionsCard() {
  return (
    <Card className="!p-4">
      <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-slate-500">
        Shortcuts
      </p>
      <h3 className="mt-2 font-display text-base tracking-wide text-slate-100">Quick open</h3>
      <ul className="mt-3 grid gap-1.5">
        {ACTIONS.map((a) => (
          <li key={a.href}>
            <Link
              href={a.href}
              className="group flex items-center justify-between rounded-lg border border-transparent px-2.5 py-2.5 text-[13px] text-slate-400 transition hover:border-violet-500/20 hover:bg-white/[0.04] hover:text-slate-100"
            >
              <span className="font-medium text-slate-300">{a.label}</span>
              <span className="text-[10px] text-slate-600 transition group-hover:text-violet-300/85">{a.hint}</span>
            </Link>
          </li>
        ))}
      </ul>
    </Card>
  );
}
