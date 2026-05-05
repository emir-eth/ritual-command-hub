"use client";

import Link from "next/link";
import { useReadContract } from "wagmi";
import { CONTRACTS, hasWen } from "@/lib/contracts";
import { ritualWenAbi } from "@/lib/abis";
import { Card } from "@/components/ui";

export function WenStatsCard() {
  const wen = CONTRACTS.ritualWen;
  const { data: tw, isLoading: lW } = useReadContract({
    address: wen,
    abi: ritualWenAbi,
    functionName: "totalWen",
    query: { enabled: Boolean(wen) },
  });
  const { data: tg, isLoading: lG } = useReadContract({
    address: wen,
    abi: ritualWenAbi,
    functionName: "totalGRitual",
    query: { enabled: Boolean(wen) },
  });

  return (
    <Card className="!p-4">
      <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-slate-500">Wen console</p>
      <h3 className="mt-2 font-display text-base tracking-wide text-slate-100">Wen / gRitual</h3>
      <p className="mt-1.5 text-[12px] leading-relaxed text-slate-500">RitualWen · on-chain totals</p>
      <div className="mt-4 grid grid-cols-2 gap-3 font-mono text-[11px] text-slate-400">
        <div>
          <p className="uppercase tracking-wider text-slate-600">Total Wen</p>
          <p className="mt-1 text-2xl tabular-nums text-violet-200/95">
            {!hasWen() ? "—" : lW ? "…" : tw?.toString() ?? "0"}
          </p>
        </div>
        <div>
          <p className="uppercase tracking-wider text-slate-600">Total gRitual</p>
          <p className="mt-1 text-2xl tabular-nums text-cyan-200/90">
            {!hasWen() ? "—" : lG ? "…" : tg?.toString() ?? "0"}
          </p>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <Link
          href="/wen"
          className="rounded-lg border border-violet-500/25 bg-violet-950/20 px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-wide text-violet-200/90 hover:border-violet-400/40"
        >
          Wen / gRitual →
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
