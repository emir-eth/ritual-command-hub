"use client";

import { useAccount, usePublicClient, useReadContract, useWriteContract } from "wagmi";
import { useEffect, useMemo, useState } from "react";
import { CONTRACTS, hasAIActionLog } from "@/lib/contracts";
import { ritualAIActionLogAbi } from "@/lib/abis";
import type { Abi } from "viem";
import { ritualTestnet } from "@/lib/chain";
import { assertTxSuccess } from "@/lib/assert-tx-success";
import { formatTxError } from "@/lib/format-tx-error";
import { useTxHistory } from "@/context/tx-history";
import { useToast } from "@/context/toast-context";
import { useRitualGas } from "@/hooks/use-ritual-gas";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { useContractGasEstimate } from "@/hooks/use-contract-gas-estimate";
import { GasEstimateCard } from "@/components/tx/GasEstimateCard";
import { TxSuccessNote } from "@/components/tx/TxSuccessNote";
import { PageShell } from "@/components/shell/PageShell";
import { Button, Card } from "@/components/ui";

const ACTION_TYPES = [
  { value: "Summarize", label: "Summarize" },
  { value: "Decide", label: "Decide" },
  { value: "Classify", label: "Classify" },
  { value: "Generate Ritual log", label: "Generate Ritual log" },
] as const;

function buildLocalDraft(actionType: string, prompt: string): string {
  const p = prompt.trim() || "(empty prompt)";
  return `[local draft] ${actionType}: placeholder line for “${p.slice(0, 120)}${p.length > 120 ? "…" : ""}”. Paste a real model reply in the result box if you want that stored instead.`;
}

export default function AiPage() {
  const { address, isConnected, chainId } = useAccount();
  const publicClient = usePublicClient({ chainId: ritualTestnet.id });
  const { addTx } = useTxHistory();
  const { notify, notifyError } = useToast();
  const { canSubmitRitualTx, balancePendingOnRitual, onRitual } = useRitualGas();
  const [prompt, setPrompt] = useState("");
  const [actionType, setActionType] = useState<string>(ACTION_TYPES[0].value);
  const [draftResult, setDraftResult] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [successHash, setSuccessHash] = useState<`0x${string}` | null>(null);
  const aiAddr = CONTRACTS.ritualAIActionLog;

  const ready = hasAIActionLog() && isConnected && chainId === ritualTestnet.id && address;
  const canAct = ready && canSubmitRitualTx;

  const { data: actionCount, refetch: refetchCount } = useReadContract({
    address: aiAddr,
    abi: ritualAIActionLogAbi,
    functionName: "actionCount",
    query: { enabled: Boolean(aiAddr) },
  });

  const { writeContractAsync, isPending } = useWriteContract();
  const [confirming, setConfirming] = useState(false);
  const busy = isPending || confirming;

  const effectiveResult = useMemo(() => {
    const manual = draftResult.trim();
    if (manual) return manual;
    return buildLocalDraft(actionType, prompt);
  }, [actionType, prompt, draftResult]);

  const aiForEstimate = useMemo(
    () => ({
      actionType,
      prompt: prompt.trim() || " ",
      result: effectiveResult,
    }),
    [actionType, prompt, effectiveResult],
  );
  const debouncedAI = useDebouncedValue(aiForEstimate, 500);
  const aiAbi = ritualAIActionLogAbi as Abi;
  const aiEstEnabled = Boolean(ready && aiAddr && !busy);
  const aiEst = useContractGasEstimate({
    contractAddress: aiAddr,
    abi: aiAbi,
    functionName: "logAIAction",
    args: [debouncedAI.actionType, debouncedAI.prompt, debouncedAI.result],
    enabled: aiEstEnabled,
  });

  useEffect(() => {
    setError(null);
    setSuccessHash(null);
  }, [address, chainId, actionType]);

  async function runAction() {
    if (!aiAddr || !address) return;
    setError(null);
    setSuccessHash(null);
    try {
      const hash = await writeContractAsync({
        address: aiAddr,
        abi: ritualAIActionLogAbi,
        functionName: "logAIAction",
        args: [actionType, prompt.trim() || " ", effectiveResult],
        chainId: ritualTestnet.id,
      });
      addTx(address, hash, `AI log · ${actionType}`);
      if (!publicClient) throw new Error("RPC client unavailable.");
      setConfirming(true);
      try {
        await assertTxSuccess(publicClient, hash);
      } finally {
        setConfirming(false);
      }
      setSuccessHash(hash);
      notify("AI action confirmed on-chain.");
      await refetchCount();
    } catch (e) {
      const msg = formatTxError(e);
      setError(msg);
      notifyError(msg);
    }
  }

  return (
    <PageShell
      eyebrow="AI"
      title="AI Action Engine"
      description="Pick a type, drop a prompt (and a result if you want). When the AI log is live and you’ve got gas, it writes for real — I won’t show a fake on-chain success."
    >
      <Card className="!p-4 border-violet-500/20 bg-violet-950/[0.12]">
        <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-violet-300/90">How it works</p>
        <p className="mt-2 text-[13px] leading-relaxed text-slate-400">
          I store <strong className="text-slate-200">prompt, action type, and result text</strong> on-chain as one entry. Paste your own model output,
          or leave the result box empty and I drop a light placeholder — later I can swap in real Ritual-side inference and still use the same flow.
        </p>
      </Card>

      {!hasAIActionLog() && (
        <Card className="!p-4">
          <p className="text-[13px] leading-relaxed text-amber-200/95">
            <strong className="text-slate-200">AI logging isn’t available on this site right now.</strong> The AI log contract isn’t linked for visitors here — if you expected it to work, the site owner needs to fix the release.
          </p>
        </Card>
      )}

      <Card className="!p-5">
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500">Action type</label>
            <select
              className="mt-2 w-full rounded-xl border border-white/[0.08] bg-black/40 px-3 py-2.5 font-sans text-[13px] text-slate-200 outline-none focus-visible:ring-2 focus-visible:ring-violet-400/40"
              value={actionType}
              onChange={(e) => setActionType(e.target.value)}
            >
              {ACTION_TYPES.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500">On-chain actions</label>
            <p className="mt-2 rounded-xl border border-white/[0.06] bg-black/30 px-3 py-2.5 font-mono text-sm tabular-nums text-slate-200">
              {actionCount !== undefined ? actionCount.toString() : "—"}
            </p>
          </div>
        </div>

        <div className="mt-4">
          <label className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500">Prompt</label>
          <textarea
            className="mt-2 min-h-[8rem] w-full resize-y rounded-xl border border-white/[0.08] bg-black/40 px-3 py-2.5 font-sans text-[13px] text-slate-200 outline-none placeholder:text-slate-600 focus-visible:ring-2 focus-visible:ring-violet-400/40"
            placeholder="Describe what you want summarized, decided, classified, or logged…"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            maxLength={4000}
          />
        </div>

        <div className="mt-4">
          <label className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500">
            Result (optional — leave empty and I drop a small placeholder line)
          </label>
          <textarea
            className="mt-2 min-h-[5rem] w-full resize-y rounded-xl border border-white/[0.08] bg-black/40 px-3 py-2.5 font-sans text-[13px] text-slate-200 outline-none placeholder:text-slate-600 focus-visible:ring-2 focus-visible:ring-violet-400/40"
            placeholder="Paste the model output you want stored on-chain, or leave empty for my placeholder line…"
            value={draftResult}
            onChange={(e) => setDraftResult(e.target.value)}
            maxLength={8000}
          />
        </div>

        <div className="mt-4 rounded-xl border border-dashed border-cyan-500/25 bg-cyan-950/15 px-3 py-2">
          <p className="font-mono text-[10px] uppercase tracking-wider text-cyan-300/80">What gets written</p>
          <p className="mt-1 text-[12px] leading-relaxed text-slate-500">Preview (trimmed)</p>
          <p className="mt-1 max-h-24 overflow-y-auto font-mono text-[11px] text-slate-400">{effectiveResult.slice(0, 500)}</p>
        </div>

        {aiEstEnabled && <GasEstimateCard className="mt-4" rows={[{ estimate: aiEst }]} />}

        <Button className="mt-6 w-full sm:w-auto" disabled={!canAct || busy} onClick={() => void runAction()}>
          {busy ? (confirming ? "Confirming…" : "Signing…") : "Log on-chain"}
        </Button>

        {!isConnected && <p className="mt-4 text-[13px] text-slate-500">Connect your wallet to continue.</p>}
        {isConnected && chainId !== ritualTestnet.id && (
          <p className="mt-4 text-[13px] text-amber-200/90">
            <strong className="text-slate-200">Wrong network.</strong> Switch to Ritual testnet from the top bar.
          </p>
        )}
        {ready && balancePendingOnRitual && <p className="mt-4 text-[13px] text-slate-500">Confirming RITUAL balance…</p>}
        {ready && onRitual && !balancePendingOnRitual && !canSubmitRitualTx && (
          <p className="mt-4 text-[13px] text-amber-100/95">
            <strong className="text-slate-200">Insufficient RITUAL for gas.</strong> Fund the wallet to submit.
          </p>
        )}
        {successHash && <TxSuccessNote hash={successHash} label="AI log" />}
        {error && (
          <p className="mt-4 rounded-xl border border-rose-500/25 bg-rose-950/25 px-3 py-2.5 text-[13px] text-rose-100/95">
            {error}
          </p>
        )}
      </Card>
    </PageShell>
  );
}
