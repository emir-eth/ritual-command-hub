"use client";

import { useAccount, usePublicClient, useReadContract, useWriteContract } from "wagmi";
import { useEffect, useState } from "react";
import { evmTimestampToMs, formatDistanceToNow } from "@/lib/time";
import { CONTRACTS, hasGuestbook } from "@/lib/contracts";
import { ritualGuestbookAbi } from "@/lib/abis";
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

type Msg = { author: `0x${string}`; text: string; timestamp: bigint };

export default function GuestbookPage() {
  const { address, isConnected, chainId } = useAccount();
  const publicClient = usePublicClient({ chainId: ritualTestnet.id });
  const { addTx } = useTxHistory();
  const { notify, notifyError } = useToast();
  const { canSubmitRitualTx, balancePendingOnRitual, onRitual } = useRitualGas();
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [successHash, setSuccessHash] = useState<`0x${string}` | null>(null);

  const gb = CONTRACTS.ritualGuestbook;
  const gbAbi = ritualGuestbookAbi as Abi;
  const ready = hasGuestbook() && isConnected && chainId === ritualTestnet.id && address;
  const canAct = ready && canSubmitRitualTx;
  const debouncedMessage = useDebouncedValue(text.trim(), 450);

  const { data: count, refetch: refetchCount } = useReadContract({
    address: gb,
    abi: ritualGuestbookAbi,
    functionName: "messageCount",
    query: { enabled: Boolean(gb) },
  });

  const { data: slice, refetch: refetchSlice } = useReadContract({
    address: gb,
    abi: ritualGuestbookAbi,
    functionName: "getMessagesSlice",
    args: [0n, 30n],
    query: { enabled: Boolean(gb) },
  });

  const messages: Msg[] =
    slice && Array.isArray(slice) ? ([...slice].reverse() as Msg[]) : [];

  const { writeContractAsync, isPending } = useWriteContract();
  const [confirming, setConfirming] = useState(false);
  const busy = isPending || confirming;

  const messageForEstimate = debouncedMessage.length > 0 ? debouncedMessage : ".";
  const guestEstEnabled = Boolean(ready && gb && !busy);
  const guestEst = useContractGasEstimate({
    contractAddress: gb,
    abi: gbAbi,
    functionName: "writeMessage",
    args: [messageForEstimate],
    enabled: guestEstEnabled,
  });

  useEffect(() => {
    setError(null);
    setSuccessHash(null);
  }, [address, chainId]);

  async function submit() {
    if (!gb || !address) return;
    const trimmed = text.trim();
    if (!trimmed) {
      setError("Message cannot be empty.");
      return;
    }
    setError(null);
    setSuccessHash(null);
    try {
      const hash = await writeContractAsync({
        address: gb,
        abi: ritualGuestbookAbi,
        functionName: "writeMessage",
        args: [trimmed],
        chainId: ritualTestnet.id,
      });
      addTx(address, hash, "Guestbook message");
      if (!publicClient) throw new Error("RPC client unavailable.");
      setConfirming(true);
      try {
        await assertTxSuccess(publicClient, hash);
      } finally {
        setConfirming(false);
      }
      setSuccessHash(hash);
      notify("Guestbook message confirmed on-chain.");
      setText("");
      await refetchCount();
      await refetchSlice();
    } catch (e) {
      const msg = formatTxError(e);
      setError(msg);
      notifyError(msg);
    }
  }

  return (
    <PageShell
      eyebrow="Guestbook"
      title="Guestbook"
      description="Messages live on-chain (length capped). I read the list straight from the guestbook contract — what you see is what is stored there."
    >
      {!hasGuestbook() && (
        <Card className="!p-4">
          <p className="text-[13px] leading-relaxed text-amber-200/95">
            <strong className="text-slate-200">Guestbook isn’t available on this site right now.</strong> The guestbook contract isn’t linked for visitors here — if you expected it to work, the site owner needs to fix the release.
          </p>
        </Card>
      )}

      <Card className="!p-5">
        <label className="block">
          <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500">
            Message
          </span>
          <textarea
            className="mt-2 w-full rounded-xl border border-white/10 bg-[#05050a]/90 px-3 py-3 text-[15px] leading-relaxed text-slate-200 placeholder:text-slate-600 focus:border-violet-400/35 focus:outline-none focus:ring-1 focus:ring-violet-400/25"
            rows={4}
            maxLength={500}
            placeholder="Write your entry…"
            value={text}
            onChange={(e) => setText(e.target.value)}
            disabled={!ready || busy}
          />
        </label>
        <div className="mt-2 flex justify-between font-mono text-[11px] text-slate-500">
          <span>{text.length} / 500</span>
          <span>On-chain total: {count?.toString() ?? "—"}</span>
        </div>
        {guestEstEnabled && (
          <GasEstimateCard
            className="mt-4"
            rows={[{ estimate: guestEst }]}
            footnote={
              debouncedMessage.length === 0
                ? "Baseline uses a 1-character message (contract rejects empty). Numbers update as you type."
                : undefined
            }
          />
        )}
        <Button className="mt-5" disabled={!canAct || busy} onClick={() => void submit()}>
          {busy ? (confirming ? "Confirming…" : "Submitting…") : "Write to guestbook"}
        </Button>
        {!isConnected && <p className="mt-3 text-[13px] text-slate-500">Connect wallet to write.</p>}
        {isConnected && chainId !== ritualTestnet.id && (
          <p className="mt-3 text-[13px] text-amber-200/90">
            <strong className="text-slate-200">Wrong network.</strong> Switch to Ritual testnet from the top bar.
          </p>
        )}
        {ready && balancePendingOnRitual && <p className="mt-3 text-[13px] text-slate-500">Checking RITUAL balance…</p>}
        {ready && onRitual && !balancePendingOnRitual && !canSubmitRitualTx && (
          <p className="mt-3 text-[13px] text-amber-100/95">
            <strong className="text-slate-200">Insufficient RITUAL for gas.</strong> Fund the wallet to submit.
          </p>
        )}
        {successHash && <TxSuccessNote hash={successHash} label="Guestbook" />}
        {error && (
          <p className="mt-3 rounded-xl border border-rose-500/25 bg-rose-950/25 px-3 py-2.5 text-[13px] text-rose-100/95">
            {error}
          </p>
        )}
      </Card>

      <div className="space-y-3">
        <h2 className="font-mono text-[10px] font-semibold uppercase tracking-widest text-slate-500">
          Recent on-chain
        </h2>
        {messages.length === 0 ? (
          <Card className="!p-4">
            <p className="text-[13px] text-slate-500">No messages yet.</p>
          </Card>
        ) : (
          <ul className="space-y-3">
            {messages.map((m, i) => (
              <li key={`${m.timestamp}-${i}`}>
                <Card className="!p-4">
                  <p className="whitespace-pre-wrap text-[15px] leading-relaxed text-slate-200">{m.text}</p>
                  <div className="mt-3 flex flex-wrap items-center gap-2 font-mono text-[11px] text-slate-500">
                    <span className="text-slate-400">{m.author}</span>
                    <span className="text-slate-600">·</span>
                    <span>{formatDistanceToNow(evmTimestampToMs(m.timestamp))}</span>
                  </div>
                </Card>
              </li>
            ))}
          </ul>
        )}
      </div>
    </PageShell>
  );
}
