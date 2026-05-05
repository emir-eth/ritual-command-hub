"use client";

import { useAccount, usePublicClient, useReadContract, useWriteContract } from "wagmi";
import { useEffect, useState } from "react";
import { CONTRACTS, hasGm } from "@/lib/contracts";
import { ritualGMAbi } from "@/lib/abis";
import type { Abi } from "viem";
import { ritualTestnet } from "@/lib/chain";
import { assertTxSuccess } from "@/lib/assert-tx-success";
import { formatTxError } from "@/lib/format-tx-error";
import { useTxHistory } from "@/context/tx-history";
import { useToast } from "@/context/toast-context";
import { useRitualGas } from "@/hooks/use-ritual-gas";
import { useGmGnNetworkTotals } from "@/hooks/use-gm-gn-network-totals";
import { useContractGasEstimate } from "@/hooks/use-contract-gas-estimate";
import { formatDistanceToNow } from "@/lib/time";
import { GasEstimateCard } from "@/components/tx/GasEstimateCard";
import { TxSuccessNote } from "@/components/tx/TxSuccessNote";
import { PageShell } from "@/components/shell/PageShell";
import { Button, Card } from "@/components/ui";

export default function GmPage() {
  const { address, isConnected, chainId } = useAccount();
  const publicClient = usePublicClient({ chainId: ritualTestnet.id });
  const { addTx } = useTxHistory();
  const { notify, notifyError } = useToast();
  const { canSubmitRitualTx, balancePendingOnRitual, onRitual } = useRitualGas();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<{ hash: `0x${string}`; label: string } | null>(null);

  const ready = hasGm() && isConnected && chainId === ritualTestnet.id && address;
  const canAct = ready && canSubmitRitualTx;
  const gmAddr = CONTRACTS.ritualGM;
  const gmAbi = ritualGMAbi as Abi;

  const { data: gmForWallet, refetch: refetchGm } = useReadContract({
    address: gmAddr,
    abi: ritualGMAbi,
    functionName: "gmCount",
    args: address ? [address] : undefined,
    query: { enabled: Boolean(gmAddr && address) },
  });

  const { data: gnForWallet, refetch: refetchGn } = useReadContract({
    address: gmAddr,
    abi: ritualGMAbi,
    functionName: "gnCount",
    args: address ? [address] : undefined,
    query: { enabled: Boolean(gmAddr && address) },
  });

  const { gmTotal, gnTotal, lastUpdatedMs, loading: netLoading, refetch: refetchNetTotals } = useGmGnNetworkTotals();

  const { writeContractAsync, isPending } = useWriteContract();
  const [confirming, setConfirming] = useState(false);
  const busy = isPending || confirming;

  const estEnabled = Boolean(hasGm() && isConnected && chainId === ritualTestnet.id && address && gmAddr && !busy);
  const estGm = useContractGasEstimate({
    contractAddress: gmAddr,
    abi: gmAbi,
    functionName: "sendGM",
    enabled: estEnabled,
  });
  const estGn = useContractGasEstimate({
    contractAddress: gmAddr,
    abi: gmAbi,
    functionName: "sendGN",
    enabled: estEnabled,
  });

  useEffect(() => {
    setError(null);
    setSuccess(null);
  }, [address, chainId]);

  async function send(kind: "gm" | "gn") {
    if (!gmAddr || !address) return;
    setError(null);
    setSuccess(null);
    try {
      const hash = await writeContractAsync({
        address: gmAddr,
        abi: ritualGMAbi,
        functionName: kind === "gm" ? "sendGM" : "sendGN",
        chainId: ritualTestnet.id,
      });
      addTx(address, hash, kind === "gm" ? "Send GM" : "Send GN");
      if (!publicClient) throw new Error("RPC client unavailable.");
      setConfirming(true);
      try {
        await assertTxSuccess(publicClient, hash);
      } finally {
        setConfirming(false);
      }
      setSuccess({ hash, label: kind === "gm" ? "GM" : "GN" });
      notify(kind === "gm" ? "GM confirmed on-chain." : "GN confirmed on-chain.");
      await refetchGm();
      await refetchGn();
      await refetchNetTotals();
    } catch (e) {
      const msg = formatTxError(e);
      setError(msg);
      notifyError(msg);
    }
  }

  return (
    <PageShell
      eyebrow="GM"
      title="GM / GN"
      description="Tap GM or GN on Ritual testnet (chain 1979) and your counters move on-chain. Takes a little RITUAL for gas. If the chain or the hookup is wrong, I show the error — no fake success state."
    >
      {!hasGm() && (
        <Card className="!p-4">
          <p className="text-[13px] leading-relaxed text-amber-200/95">
            <strong className="text-slate-200">GM isn’t available on this site right now.</strong> The Ritual GM contract isn’t linked for visitors here — if you expected it to work, the site owner needs to fix the release.
          </p>
        </Card>
      )}

      <Card className="!p-5">
        <div className="grid grid-cols-2 gap-4 rounded-xl border border-white/[0.06] bg-black/25 p-4">
          <div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500">
              Your GM
            </p>
            <p className="mt-1 font-display text-3xl tabular-nums text-slate-100">{gmForWallet?.toString() ?? "—"}</p>
          </div>
          <div className="text-right">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500">
              Your GN
            </p>
            <p className="mt-1 font-display text-3xl tabular-nums text-slate-100">{gnForWallet?.toString() ?? "—"}</p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-4 rounded-xl border border-white/[0.06] bg-black/25 p-4">
          <div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500">Total GM</p>
            <p className="mt-1 font-display text-2xl tabular-nums text-slate-200">
              {!hasGm() ? "—" : netLoading ? "…" : gmTotal?.toString() ?? "—"}
            </p>
            <p className="mt-1 font-mono text-[10px] text-slate-600">Everyone on-chain</p>
          </div>
          <div className="text-right">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500">Total GN</p>
            <p className="mt-1 font-display text-2xl tabular-nums text-slate-200">
              {!hasGm() ? "—" : netLoading ? "…" : gnTotal?.toString() ?? "—"}
            </p>
            <p className="mt-1 font-mono text-[10px] text-slate-600">Everyone on-chain</p>
          </div>
        </div>
        <p className="mt-2 font-mono text-[10px] text-slate-600">
          Last updated: {lastUpdatedMs ? formatDistanceToNow(lastUpdatedMs) : "—"}
        </p>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <Button className="flex-1" disabled={!canAct || busy} onClick={() => void send("gm")}>
            {busy ? (confirming ? "Confirming…" : "Signing…") : "Send GM"}
          </Button>
          <Button
            className="flex-1"
            variant="secondary"
            disabled={!canAct || busy}
            onClick={() => void send("gn")}
          >
            {busy ? (confirming ? "Confirming…" : "Signing…") : "Send GN"}
          </Button>
        </div>

        {estEnabled && (
          <GasEstimateCard
            className="mt-5"
            rows={[
              { label: "GM", estimate: estGm },
              { label: "GN", estimate: estGn },
            ]}
          />
        )}

        {!isConnected && (
          <p className="mt-4 text-center text-[13px] text-slate-500">Connect your wallet to continue.</p>
        )}
        {isConnected && chainId !== ritualTestnet.id && (
          <p className="mt-4 text-center text-[13px] text-amber-200/90">
            <strong className="text-slate-200">Wrong network.</strong> Switch to Ritual testnet from the top bar.
          </p>
        )}
        {ready && balancePendingOnRitual && (
          <p className="mt-4 text-center text-[13px] text-slate-500">Checking RITUAL balance…</p>
        )}
        {ready && onRitual && !balancePendingOnRitual && !canSubmitRitualTx && (
          <p className="mt-4 text-center text-[13px] text-amber-100/95">
            <strong className="text-slate-200">Insufficient RITUAL for gas.</strong> Fund the wallet on chain 1979 to
            submit transactions.
          </p>
        )}
        {success && <TxSuccessNote hash={success.hash} label={success.label} />}
        {error && (
          <p className="mt-4 rounded-xl border border-rose-500/25 bg-rose-950/25 px-3 py-2.5 text-center text-[13px] text-rose-100/95">
            {error}
          </p>
        )}
      </Card>
    </PageShell>
  );
}
