"use client";

import { useEffect, useState } from "react";
import { useAccount, useBalance } from "wagmi";
import { formatEther } from "viem";
import { ritualTestnet } from "@/lib/chain";
import { hasAIActionLog, hasFactory, hasGm, hasGuestbook } from "@/lib/contracts";
import { useRitualGas } from "@/hooks/use-ritual-gas";
import { Card } from "@/components/ui";

function ConsoleRow({
  keyLabel,
  value,
  tone,
}: {
  keyLabel: string;
  value: string;
  tone: "ok" | "warn" | "muted" | "info";
}) {
  const toneCls =
    tone === "ok"
      ? "text-emerald-400/95"
      : tone === "warn"
        ? "text-amber-300/95"
        : tone === "info"
          ? "text-cyan-300/90"
          : "text-slate-400";
  return (
    <div className="flex min-h-[1.5rem] items-baseline justify-between gap-3 border-b border-white/[0.05] py-1.5 font-mono text-[11px] last:border-b-0">
      <span className="shrink-0 tracking-wide text-slate-600">{keyLabel}</span>
      <span className={`min-w-0 text-right uppercase tracking-wide ${toneCls}`}>{value}</span>
    </div>
  );
}

export function SystemStatusCard() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  const { address, isConnected, chainId } = useAccount();
  const onRitual = chainId === ritualTestnet.id;
  const { data: bal, isLoading: balLoading } = useBalance({
    address,
    chainId: ritualTestnet.id,
    query: { enabled: Boolean(isConnected && address) },
  });
  const { balancePendingOnRitual } = useRitualGas();

  const ritualConnected = isConnected && onRitual;
  const walletConnected = isConnected;

  const ritualBal =
    !isConnected || !onRitual
      ? { text: "—", tone: "muted" as const }
      : balLoading || balancePendingOnRitual
        ? { text: "SYNC…", tone: "info" as const }
        : bal
          ? {
              text: `${Number(formatEther(bal.value)).toFixed(6)} ${ritualTestnet.nativeCurrency.symbol}`,
              tone: bal.value > 0n ? ("ok" as const) : ("warn" as const),
            }
          : { text: "—", tone: "muted" as const };

  const contractsReady = hasGm() && hasGuestbook() && hasFactory();

  return (
    <Card className="!overflow-hidden !p-0 border border-white/[0.08] bg-[#06060d]/90 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.04)]">
      <div className="border-b border-white/[0.06] bg-black/50 px-3 py-2">
        <div className="flex items-center justify-between gap-2">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
            status
          </p>
          <span className="font-mono text-[9px] tabular-nums text-slate-600">chain {ritualTestnet.id}</span>
        </div>
        <p className="mt-1 font-mono text-[10px] leading-none text-emerald-500/80">
          <span className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.45)]" />
          live
        </p>
      </div>
      <div className="px-3 py-2">
        {!mounted ? (
          <>
            <ConsoleRow keyLabel="Ritual chain" value="…" tone="muted" />
            <ConsoleRow keyLabel="Wallet" value="…" tone="muted" />
            <ConsoleRow keyLabel="RITUAL balance" value="…" tone="muted" />
            <ConsoleRow keyLabel="Core contracts" value="…" tone="muted" />
            <ConsoleRow keyLabel="AI log" value="…" tone="muted" />
          </>
        ) : (
          <>
            <ConsoleRow
              keyLabel="Ritual chain"
              value={ritualConnected ? "connected" : "not connected"}
              tone={ritualConnected ? "ok" : "warn"}
            />
            <ConsoleRow
              keyLabel="Wallet"
              value={walletConnected ? "connected" : "not connected"}
              tone={walletConnected ? "ok" : "warn"}
            />
            <ConsoleRow keyLabel="RITUAL balance" value={ritualBal.text} tone={ritualBal.tone} />
            <ConsoleRow
              keyLabel="Core contracts"
              value={contractsReady ? "yes" : "no"}
              tone={contractsReady ? "ok" : "warn"}
            />
            <ConsoleRow
              keyLabel="AI log"
              value={hasAIActionLog() ? "ready" : "not ready"}
              tone={hasAIActionLog() ? "ok" : "warn"}
            />
          </>
        )}
      </div>
    </Card>
  );
}
