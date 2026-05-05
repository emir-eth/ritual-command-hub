"use client";

import { useAccount, useBalance } from "wagmi";
import { formatEther } from "viem";
import { ritualTestnet, txUrl } from "@/lib/chain";
import { useTxHistory } from "@/context/tx-history";
import { PageShell } from "@/components/shell/PageShell";
import { Button, Card } from "@/components/ui";

export default function ProfilePage() {
  const { address, isConnected, chainId } = useAccount();
  const { data: bal, isLoading: balLoading } = useBalance({
    address,
    chainId: ritualTestnet.id,
  });
  const { entries, clearCurrent } = useTxHistory();

  const onRitual = chainId === ritualTestnet.id;

  return (
    <PageShell
      eyebrow="Session"
      title="Profile"
      description="Quick snapshot of the connected wallet plus a short tx list I keep only in your browser when you sign stuff here. Explorer links are real — this is not a full wallet history search."
    >
      <Card className="!p-5">
        <h2 className="font-mono text-[10px] font-semibold uppercase tracking-widest text-slate-500">
          Wallet
        </h2>
        {!isConnected ? (
          <p className="mt-3 text-[14px] leading-relaxed text-slate-500">Connect a wallet to see details.</p>
        ) : (
          <dl className="mt-4 space-y-3 text-[14px]">
            <div className="flex flex-col gap-1 border-t border-white/[0.06] pt-3 first:border-t-0 first:pt-0 sm:flex-row sm:justify-between">
              <dt className="font-mono text-[11px] uppercase tracking-wide text-slate-500">Address</dt>
              <dd className="break-all font-mono text-[13px] text-slate-300">{address}</dd>
            </div>
            <div className="flex flex-col gap-1 sm:flex-row sm:justify-between">
              <dt className="font-mono text-[11px] uppercase tracking-wide text-slate-500">Network</dt>
              <dd className={onRitual ? "text-emerald-300/95" : "text-amber-200/95"}>
                {onRitual ? "Ritual testnet (1979)" : `Chain ${chainId ?? "—"}`}
              </dd>
            </div>
            <div className="flex flex-col gap-1 sm:flex-row sm:justify-between">
              <dt className="font-mono text-[11px] uppercase tracking-wide text-slate-500">RITUAL</dt>
              <dd className="tabular-nums text-slate-200">
                {balLoading ? "…" : bal ? `${Number(formatEther(bal.value)).toFixed(6)}` : "—"}
              </dd>
            </div>
          </dl>
        )}
      </Card>

      <Card className="!p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-mono text-[10px] font-semibold uppercase tracking-widest text-slate-500">
            Local transaction log
          </h2>
          <Button variant="ghost" className="!text-xs" disabled={!isConnected || entries.length === 0} onClick={clearCurrent}>
            Clear wallet log
          </Button>
        </div>
        {!isConnected ? (
          <p className="mt-4 text-[14px] text-slate-500">No wallet connected.</p>
        ) : entries.length === 0 ? (
          <p className="mt-4 text-[14px] leading-relaxed text-slate-500">
            No entries yet. Actions from GM, Guestbook, or Deploy will appear here with explorer links.
          </p>
        ) : (
          <ul className="mt-4 divide-y divide-white/[0.06]">
            {entries.map((e) => (
              <li
                key={e.hash}
                className="flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="text-[14px] font-medium text-slate-200">{e.title}</p>
                  <p className="font-mono text-[11px] text-slate-500">{new Date(e.ts).toLocaleString()}</p>
                </div>
                <a
                  className="shrink-0 font-mono text-[12px] text-violet-300/90 underline hover:text-cyan-300"
                  href={txUrl(e.hash)}
                  target="_blank"
                  rel="noreferrer"
                >
                  Explorer →
                </a>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </PageShell>
  );
}
