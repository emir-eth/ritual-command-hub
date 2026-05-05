"use client";

import { useAccount, usePublicClient, useWriteContract } from "wagmi";
import Link from "next/link";
import { useEffect, useState } from "react";
import { CONTRACTS, hasFactory } from "@/lib/contracts";
import { simpleFactoryAbi } from "@/lib/abis";
import type { Abi } from "viem";
import { addressUrl, ritualTestnet, txUrl } from "@/lib/chain";
import { formatTxError } from "@/lib/format-tx-error";
import { parseContractDeployed } from "@/lib/decode-factory";
import { playSuccessConfetti } from "@/lib/play-success-confetti";
import { useTxHistory } from "@/context/tx-history";
import { useToast } from "@/context/toast-context";
import { useRitualGas } from "@/hooks/use-ritual-gas";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { useContractGasEstimate } from "@/hooks/use-contract-gas-estimate";
import { GasEstimateCard } from "@/components/tx/GasEstimateCard";
import { PageShell } from "@/components/shell/PageShell";
import { Button, Card } from "@/components/ui";

export default function DeployPage() {
  const { address, isConnected, chainId } = useAccount();
  const publicClient = usePublicClient({ chainId: ritualTestnet.id });
  const { addTx } = useTxHistory();
  const { notify, notifyError } = useToast();
  const { canSubmitRitualTx, balancePendingOnRitual, onRitual } = useRitualGas();
  const [label, setLabel] = useState("my-ritual-contract");
  const [error, setError] = useState<string | null>(null);
  const [lastInstance, setLastInstance] = useState<`0x${string}` | null>(null);
  const [lastTx, setLastTx] = useState<`0x${string}` | null>(null);

  const factory = CONTRACTS.simpleFactory;
  const factoryAbi = simpleFactoryAbi as Abi;
  const ready = hasFactory() && isConnected && chainId === ritualTestnet.id && address && publicClient;
  const canAct = ready && canSubmitRitualTx;
  const debouncedLabel = useDebouncedValue(label.trim(), 400);

  const { writeContractAsync, isPending } = useWriteContract();

  const labelForEstimate = debouncedLabel.length > 0 ? debouncedLabel : ".";
  const deployEstEnabled = Boolean(ready && factory && !isPending);
  const deployEst = useContractGasEstimate({
    contractAddress: factory,
    abi: factoryAbi,
    functionName: "deploySimple",
    args: [labelForEstimate],
    enabled: deployEstEnabled,
  });

  useEffect(() => {
    setError(null);
  }, [address, chainId]);

  async function deploy() {
    if (!factory || !address || !publicClient) return;
    const trimmed = label.trim();
    if (!trimmed) {
      setError("Label is required.");
      return;
    }
    setError(null);
    setLastInstance(null);
    setLastTx(null);
    try {
      const hash = await writeContractAsync({
        address: factory,
        abi: simpleFactoryAbi,
        functionName: "deploySimple",
        args: [trimmed],
        chainId: ritualTestnet.id,
      });
      addTx(address, hash, `Deploy: ${trimmed}`);
      setLastTx(hash);
      notify("Deploy transaction submitted — waiting for confirmation…");
      const receipt = await publicClient.waitForTransactionReceipt({ hash });
      if (receipt.status === "reverted") {
        const msg = "Deploy transaction reverted on-chain.";
        setError(msg);
        notifyError(msg);
        return;
      }
      const instance = parseContractDeployed(receipt.logs, factory);
      if (instance) setLastInstance(instance);
      notify("Deploy confirmed on-chain.");
      playSuccessConfetti();
    } catch (e) {
      const msg = formatTxError(e);
      setError(msg);
      notifyError(msg);
    }
  }

  return (
    <PageShell
      eyebrow="Deploy"
      title="Deploy"
      description="Pick a label and the factory mints a tiny contract you own — the label lives on that contract. I still use Activity and Inspector when I want the comfy view instead of digging through the explorer."
    >
      {!hasFactory() && (
        <Card className="!p-4">
          <p className="text-[13px] leading-relaxed text-amber-200/95">
            <strong className="text-slate-200">Deploy isn’t available on this site right now.</strong> The factory contract isn’t linked for visitors here — if you expected it to work, the site owner needs to fix the release.
          </p>
        </Card>
      )}

      <Card className="!p-5">
        <label className="block">
          <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500">
            Instance label (on-chain)
          </span>
          <input
            className="mt-2 w-full rounded-xl border border-white/10 bg-[#05050a]/90 px-3 py-2.5 font-mono text-[14px] text-slate-200 focus:border-violet-400/35 focus:outline-none focus:ring-1 focus:ring-violet-400/25"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            disabled={isPending}
          />
          <p className="mt-2 text-[12px] leading-relaxed text-slate-500">
            That string becomes the on-chain label on your new contract. Explorers love showing address and bytecode — they do not always surface
            little text fields. After deploy confirms, use <strong className="text-slate-400">Open in Inspector →</strong> below (or paste the
            contract address on <strong className="text-slate-400">Inspector</strong> with type <strong className="text-slate-400">SimpleOwned</strong>
            ) to read label and owner.
          </p>
        </label>
        {deployEstEnabled && (
          <GasEstimateCard
            className="mt-4"
            rows={[{ estimate: deployEst }]}
            footnote={
              debouncedLabel.length === 0
                ? "Baseline uses a short placeholder label; estimate tightens to your label after you pause typing."
                : undefined
            }
          />
        )}
        <Button className="mt-6" disabled={!canAct || isPending} onClick={() => void deploy()}>
          {isPending ? "Deploying…" : "Deploy via factory"}
        </Button>
        {!isConnected && <p className="mt-3 text-[13px] text-slate-500">Connect wallet to deploy.</p>}
        {isConnected && chainId !== ritualTestnet.id && (
          <p className="mt-3 text-[13px] text-amber-200/90">
            <strong className="text-slate-200">Wrong network.</strong> Switch to Ritual testnet from the top bar.
          </p>
        )}
        {ready && balancePendingOnRitual && (
          <p className="mt-3 text-[13px] text-slate-500">Checking RITUAL balance…</p>
        )}
        {ready && onRitual && !balancePendingOnRitual && !canSubmitRitualTx && (
          <p className="mt-3 text-[13px] text-amber-100/95">
            <strong className="text-slate-200">Insufficient RITUAL for gas.</strong> Fund the wallet to deploy.
          </p>
        )}
        {error && (
          <p className="mt-3 rounded-xl border border-rose-500/25 bg-rose-950/25 px-3 py-2.5 text-[13px] text-rose-100/95">
            {error}
          </p>
        )}
      </Card>

      {(lastTx || lastInstance) && (
        <Card className="!p-5">
          <h2 className="font-mono text-[10px] font-semibold uppercase tracking-widest text-slate-500">Last run</h2>
          {lastTx && (
            <p className="mt-2 break-all font-mono text-[12px] leading-relaxed text-slate-400">
              <span className="text-slate-600">tx </span>
              <a className="text-violet-300 underline hover:text-cyan-300" href={txUrl(lastTx)} target="_blank" rel="noreferrer">
                {lastTx}
              </a>
            </p>
          )}
          {lastInstance && (
            <div className="mt-2 space-y-2">
              <p className="break-all font-mono text-[12px] leading-relaxed text-slate-400">
                <span className="text-slate-600">contract </span>
                <a
                  className="text-violet-300 underline hover:text-cyan-300"
                  href={addressUrl(lastInstance)}
                  target="_blank"
                  rel="noreferrer"
                >
                  {lastInstance}
                </a>
              </p>
              <div className="flex flex-wrap gap-2">
                <Link
                  href={`/inspector?address=${encodeURIComponent(lastInstance)}&kind=simple`}
                  className="inline-flex rounded-lg border border-violet-500/30 bg-violet-950/25 px-3 py-2 font-mono text-[11px] font-semibold uppercase tracking-wide text-violet-200/95 hover:border-violet-400/45 hover:bg-violet-950/40"
                >
                  Open in Inspector →
                </Link>
                <Link
                  href="/deployments"
                  className="inline-flex rounded-lg border border-white/[0.1] px-3 py-2 font-mono text-[11px] font-semibold uppercase tracking-wide text-slate-300 hover:border-white/20 hover:text-white"
                >
                  All deployments →
                </Link>
              </div>
            </div>
          )}
          {!lastInstance && lastTx && (
            <p className="mt-2 text-[12px] text-amber-200/90">
              Could not parse instance from logs — check the transaction on the explorer.
            </p>
          )}
        </Card>
      )}
    </PageShell>
  );
}
