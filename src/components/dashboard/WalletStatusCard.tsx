"use client";

import { useAccount, useBalance } from "wagmi";
import { formatEther } from "viem";
import { ritualTestnet } from "@/lib/chain";
import { useRitualGas } from "@/hooks/use-ritual-gas";
import { Card } from "@/components/ui";

export function WalletStatusCard() {
  const { address, isConnected, chainId } = useAccount();
  const { data: bal, isLoading } = useBalance({
    address,
    chainId: ritualTestnet.id,
  });
  const { onRitual, canSubmitRitualTx, balancePendingOnRitual } = useRitualGas();

  const chip = !isConnected
    ? { label: "Disconnected", cls: "border-slate-700/60 bg-slate-900/50 text-slate-400" }
    : !onRitual
      ? { label: "Wrong network", cls: "border-amber-800/50 bg-amber-950/30 text-amber-200/90" }
      : balancePendingOnRitual
        ? { label: "Syncing", cls: "border-slate-600/50 bg-slate-900/40 text-slate-400" }
        : canSubmitRitualTx
          ? { label: "Funded", cls: "border-emerald-800/45 bg-emerald-950/30 text-emerald-200/90" }
          : { label: "Low gas", cls: "border-amber-800/45 bg-amber-950/25 text-amber-200/90" };

  return (
    <Card className="!p-4">
      <div className="flex items-center justify-between gap-2">
        <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-slate-500">
          Wallet
        </p>
        <span className={`rounded border px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-wide ${chip.cls}`}>
          {chip.label}
        </span>
      </div>
      <h3 className="mt-2 font-display text-base tracking-wide text-slate-100">Session</h3>
      <dl className="mt-3 space-y-2.5 font-mono text-[12px] text-slate-500">
        <div className="flex justify-between gap-2 border-t border-white/[0.06] pt-2.5">
          <dt>ADDRESS</dt>
          <dd className="max-w-[11rem] truncate text-right text-slate-400" title={address ?? undefined}>
            {isConnected && address ? `${address.slice(0, 8)}…${address.slice(-6)}` : "—"}
          </dd>
        </div>
        <div className="flex justify-between gap-2">
          <dt>CHAIN</dt>
          <dd className="tabular-nums text-slate-200">{isConnected ? (chainId ?? "—").toString() : "—"}</dd>
        </div>
        <div className="flex justify-between gap-2">
          <dt>RITUAL</dt>
          <dd className="tabular-nums text-slate-200">
            {!isConnected || !onRitual
              ? "—"
              : isLoading || balancePendingOnRitual
                ? "…"
                : bal
                  ? `${Number(formatEther(bal.value)).toFixed(6)}`
                  : "—"}
          </dd>
        </div>
        <div className="flex justify-between gap-2 text-[10px]">
          <dt>TX_GATE</dt>
          <dd className={canSubmitRitualTx ? "text-emerald-300/80" : "text-slate-500"}>
            {canSubmitRitualTx ? "unlocked" : "locked"}
          </dd>
        </div>
      </dl>
    </Card>
  );
}
