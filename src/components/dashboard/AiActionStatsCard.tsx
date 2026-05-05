"use client";

import Link from "next/link";
import { useReadContract } from "wagmi";
import { CONTRACTS, hasAIActionLog } from "@/lib/contracts";
import { ritualAIActionLogAbi } from "@/lib/abis";
import { Card } from "@/components/ui";

export function AiActionStatsCard() {
  const ai = CONTRACTS.ritualAIActionLog;
  const { data, isLoading } = useReadContract({
    address: ai,
    abi: ritualAIActionLogAbi,
    functionName: "actionCount",
    query: { enabled: Boolean(ai) },
  });

  return (
    <Card className="!p-4">
      <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-slate-500">AI console</p>
      <h3 className="mt-2 font-display text-base tracking-wide text-slate-100">On-chain AI logs</h3>
      <p className="mt-1.5 text-[12px] leading-relaxed text-slate-500">RitualAIActionLog · actionCount</p>
      <p className="mt-4 font-mono text-3xl tabular-nums text-violet-200/95">
        {!hasAIActionLog() ? "—" : isLoading ? "…" : data?.toString() ?? "0"}
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        <Link
          href="/ai"
          className="rounded-lg border border-violet-500/25 bg-violet-950/20 px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-wide text-violet-200/90 hover:border-violet-400/40"
        >
          AI engine →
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
