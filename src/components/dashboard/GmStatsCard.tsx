"use client";

import Link from "next/link";
import { useGmGnNetworkTotals } from "@/hooks/use-gm-gn-network-totals";
import { hasGm } from "@/lib/contracts";
import { formatDistanceToNow } from "@/lib/time";
import { Card } from "@/components/ui";

/** Network GM/GN totals (same source as Analytics + GM page). */
export function GmStatsCard() {
  const { gmTotal, gnTotal, lastUpdatedMs, loading, error } = useGmGnNetworkTotals();

  return (
    <Card className="!p-4">
      <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-slate-500">GM console</p>
      <h3 className="mt-2 font-display text-base tracking-wide text-slate-100">GM / GN</h3>
      <p className="mt-1.5 text-[12px] leading-relaxed text-slate-500">RitualGM · network-wide totals</p>
      {error ? (
        <p className="mt-2 text-[11px] text-amber-200/90" title={error}>
          {error}
        </p>
      ) : null}
      <div className="mt-4 grid grid-cols-2 gap-3 font-mono text-[11px] text-slate-400">
        <div>
          <p className="uppercase tracking-wider text-slate-600">Total GM</p>
          <p className="mt-1 text-2xl tabular-nums text-violet-200/95">
            {!hasGm() ? "—" : loading ? "…" : gmTotal?.toString() ?? "—"}
          </p>
        </div>
        <div>
          <p className="uppercase tracking-wider text-slate-600">Total GN</p>
          <p className="mt-1 text-2xl tabular-nums text-cyan-200/90">
            {!hasGm() ? "—" : loading ? "…" : gnTotal?.toString() ?? "—"}
          </p>
        </div>
      </div>
      <p className="mt-2 font-mono text-[10px] text-slate-600">
        Last updated: {lastUpdatedMs ? formatDistanceToNow(lastUpdatedMs) : "—"}
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        <Link
          href="/gm"
          className="rounded-lg border border-violet-500/25 bg-violet-950/20 px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-wide text-violet-200/90 hover:border-violet-400/40"
        >
          GM / GN →
        </Link>
        <Link
          href="/activity"
          className="rounded-lg border border-white/[0.08] px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-wide text-slate-400 hover:border-white/15 hover:text-slate-200"
        >
          Activity →
        </Link>
      </div>
    </Card>
  );
}
