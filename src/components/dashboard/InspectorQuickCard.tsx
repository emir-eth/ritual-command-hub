"use client";

import Link from "next/link";
import { Card } from "@/components/ui";

export function InspectorQuickCard() {
  return (
    <Card className="!p-4">
      <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-slate-500">Read-only</p>
      <h3 className="mt-2 font-display text-base tracking-wide text-slate-100">Contract inspector</h3>
      <p className="mt-1.5 text-[12px] leading-relaxed text-slate-500">
        I keep a few contract shapes here — paste an address when I do not want to dig through explorer read tabs.
      </p>
      <Link
        href="/inspector"
        className="mt-4 inline-flex rounded-lg border border-cyan-500/20 bg-cyan-950/15 px-3 py-2 font-mono text-[11px] uppercase tracking-wide text-cyan-200/90 hover:border-cyan-400/35"
      >
        Open inspector →
      </Link>
    </Card>
  );
}
