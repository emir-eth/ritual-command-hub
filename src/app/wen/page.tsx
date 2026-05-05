"use client";

import { useAccount, usePublicClient, useReadContract, useWriteContract } from "wagmi";
import { useEffect, useState } from "react";
import { CONTRACTS, hasWen } from "@/lib/contracts";
import { ritualWenAbi } from "@/lib/abis";
import type { Abi } from "viem";
import { ritualTestnet } from "@/lib/chain";
import { assertTxSuccess } from "@/lib/assert-tx-success";
import { formatTxError } from "@/lib/format-tx-error";
import { useTxHistory } from "@/context/tx-history";
import { useToast } from "@/context/toast-context";
import { useRitualGas } from "@/hooks/use-ritual-gas";
import { useContractGasEstimate } from "@/hooks/use-contract-gas-estimate";
import { GasEstimateCard } from "@/components/tx/GasEstimateCard";
import { TxSuccessNote } from "@/components/tx/TxSuccessNote";
import { PageShell } from "@/components/shell/PageShell";
import { Button, Card } from "@/components/ui";

export default function WenPage() {
  const { address, isConnected, chainId } = useAccount();
  const publicClient = usePublicClient({ chainId: ritualTestnet.id });
  const { addTx } = useTxHistory();
  const { notify, notifyError } = useToast();
  const { canSubmitRitualTx, balancePendingOnRitual, onRitual } = useRitualGas();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<{ hash: `0x${string}`; label: string } | null>(null);

  const ready = hasWen() && isConnected && chainId === ritualTestnet.id && address;
  const canAct = ready && canSubmitRitualTx;
  const wenAddr = CONTRACTS.ritualWen;
  const wenAbi = ritualWenAbi as Abi;

  const { data: myWen, refetch: refetchMyWen } = useReadContract({
    address: wenAddr,
    abi: ritualWenAbi,
    functionName: "wenCount",
    args: address ? [address] : undefined,
    query: { enabled: Boolean(wenAddr && address) },
  });

  const { data: myGRitual, refetch: refetchMyGRitual } = useReadContract({
    address: wenAddr,
    abi: ritualWenAbi,
    functionName: "gRitualCount",
    args: address ? [address] : undefined,
    query: { enabled: Boolean(wenAddr && address) },
  });

  const { data: totalWen, refetch: refetchTotalWen } = useReadContract({
    address: wenAddr,
    abi: ritualWenAbi,
    functionName: "totalWen",
    query: { enabled: Boolean(wenAddr) },
  });

  const { data: totalGRitual, refetch: refetchTotalGRitual } = useReadContract({
    address: wenAddr,
    abi: ritualWenAbi,
    functionName: "totalGRitual",
    query: { enabled: Boolean(wenAddr) },
  });

  const { writeContractAsync, isPending } = useWriteContract();
  const [confirming, setConfirming] = useState(false);
  const busy = isPending || confirming;

  const estEnabled = Boolean(hasWen() && isConnected && chainId === ritualTestnet.id && address && wenAddr && !busy);
  const estWen = useContractGasEstimate({
    contractAddress: wenAddr,
    abi: wenAbi,
    functionName: "sendWen",
    enabled: estEnabled,
  });
  const estGRitual = useContractGasEstimate({
    contractAddress: wenAddr,
    abi: wenAbi,
    functionName: "sendGRitual",
    enabled: estEnabled,
  });

  useEffect(() => {
    setError(null);
    setSuccess(null);
  }, [address, chainId]);

  async function send(kind: "wen" | "gRitual") {
    if (!wenAddr || !address) return;
    setError(null);
    setSuccess(null);
    try {
      const hash = await writeContractAsync({
        address: wenAddr,
        abi: ritualWenAbi,
        functionName: kind === "wen" ? "sendWen" : "sendGRitual",
        chainId: ritualTestnet.id,
      });
      addTx(address, hash, kind === "wen" ? "Send Wen" : "Send gRitual");
      if (!publicClient) throw new Error("RPC client unavailable.");
      setConfirming(true);
      try {
        await assertTxSuccess(publicClient, hash);
      } finally {
        setConfirming(false);
      }
      setSuccess({ hash, label: kind === "wen" ? "Wen" : "gRitual" });
      notify(kind === "wen" ? "Wen confirmed on-chain." : "gRitual confirmed on-chain.");
      await refetchMyWen();
      await refetchMyGRitual();
      await refetchTotalWen();
      await refetchTotalGRitual();
    } catch (e) {
      const msg = formatTxError(e);
      setError(msg);
      notifyError(msg);
    }
  }

  return (
    <PageShell
      eyebrow="Wen"
      title="Wen / gRitual"
      description="Same vibe as GM/GN: real txs on Ritual testnet, chain 1979, RITUAL for gas. Wen and gRitual hit the real contract — no pretend confirmations."
    >
      {!hasWen() && (
        <Card className="!p-4">
          <p className="text-[13px] leading-relaxed text-amber-200/95">
            <strong className="text-slate-200">Wen isn’t available on this site right now.</strong> The Wen contract isn’t linked for visitors here — if you expected it to work, the site owner needs to fix the release.
          </p>
        </Card>
      )}

      <Card className="!p-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-white/[0.06] bg-black/25 p-4">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500">Your Wen</p>
            <p className="mt-1 font-display text-3xl tabular-nums text-slate-100">
              {address ? (myWen?.toString() ?? "—") : "—"}
            </p>
          </div>
          <div className="rounded-xl border border-white/[0.06] bg-black/25 p-4">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500">Your gRitual</p>
            <p className="mt-1 font-display text-3xl tabular-nums text-slate-100">
              {address ? (myGRitual?.toString() ?? "—") : "—"}
            </p>
          </div>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-white/[0.06] bg-black/25 p-4">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500">Total Wen</p>
            <p className="mt-1 font-display text-2xl tabular-nums text-slate-200">{totalWen?.toString() ?? "—"}</p>
          </div>
          <div className="rounded-xl border border-white/[0.06] bg-black/25 p-4">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500">Total gRitual</p>
            <p className="mt-1 font-display text-2xl tabular-nums text-slate-200">{totalGRitual?.toString() ?? "—"}</p>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <Button className="flex-1" disabled={!canAct || busy} onClick={() => void send("wen")}>
            {busy ? (confirming ? "Confirming…" : "Signing…") : "Send Wen"}
          </Button>
          <Button
            className="flex-1"
            variant="secondary"
            disabled={!canAct || busy}
            onClick={() => void send("gRitual")}
          >
            {busy ? (confirming ? "Confirming…" : "Signing…") : "Send gRitual"}
          </Button>
        </div>

        {estEnabled && (
          <GasEstimateCard
            className="mt-5"
            rows={[
              { label: "Wen", estimate: estWen },
              { label: "gRitual", estimate: estGRitual },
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
