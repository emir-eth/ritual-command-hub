"use client";

import Link from "next/link";
import { useAccount } from "wagmi";
import { useState } from "react";
import { addressUrl, ritualTestnet, txUrl } from "@/lib/chain";
import { useFactoryDeployments } from "@/hooks/use-factory-deployments";
import { PageShell } from "@/components/shell/PageShell";
import { Button, Card } from "@/components/ui";

function CopyBtn({ text }: { text: string }) {
  const [ok, setOk] = useState(false);
  return (
    <Button
      type="button"
      variant="ghost"
      className="!px-2 !py-1 text-[10px]"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setOk(true);
          setTimeout(() => setOk(false), 1500);
        } catch {
          /* ignore */
        }
      }}
    >
      {ok ? "Copied" : "Copy"}
    </Button>
  );
}

export default function DeploymentsPage() {
  const { isConnected, chainId } = useAccount();
  const { rows, loading, error, refetch, hasFactory, ready } = useFactoryDeployments();
  const onRitualChain = chainId === ritualTestnet.id;

  return (
    <PageShell
      eyebrow="Factory"
      title="Deployments"
      description="SimpleOwned instances this wallet created via the hub factory in the last ~350k blocks (chunked like Activity). Open Inspector for reads, Deploy to mint another."
    >
      {!hasFactory && (
        <Card className="!p-4">
          <p className="text-[13px] leading-relaxed text-amber-200/95">
            <strong className="text-slate-200">Deployments aren’t available here.</strong> The factory address isn’t configured for this site.
          </p>
        </Card>
      )}

      {hasFactory && !isConnected && (
        <Card className="!p-4">
          <p className="text-[13px] text-slate-400">
            <strong className="text-slate-200">Connect your wallet</strong> to see SimpleOwned contracts you deployed from this hub.
          </p>
        </Card>
      )}

      {hasFactory && isConnected && !onRitualChain && (
        <Card className="!p-4">
          <p className="text-[13px] text-amber-200/90">
            <strong className="text-slate-200">Wrong network.</strong> Switch to Ritual testnet from the top bar.
          </p>
        </Card>
      )}

      {hasFactory && isConnected && onRitualChain && (
        <Card className="!p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500">
              Your factory deploys
            </p>
            <Button type="button" variant="secondary" className="!px-3 !py-2 text-xs" disabled={loading || !ready} onClick={() => void refetch()}>
              {loading ? "Loading…" : "Refresh"}
            </Button>
          </div>
          {error && (
            <p className="mt-3 rounded-lg border border-rose-500/25 bg-rose-950/20 px-3 py-2 text-[13px] text-rose-100/95">{error}</p>
          )}
          {!loading && !error && rows.length === 0 && (
            <p className="mt-3 text-[13px] leading-relaxed text-slate-500">
              No matching <code className="text-slate-400">ContractDeployed</code> events for this wallet in the lookback window. Deploy from{" "}
              <Link href="/deploy" className="text-violet-400 hover:text-violet-300">
                Deploy
              </Link>{" "}
              or check <Link href="/activity" className="text-violet-400 hover:text-violet-300">Activity</Link> for the full feed.
            </p>
          )}
          {rows.length > 0 && (
            <ul className="mt-4 space-y-3">
              {rows.map((r) => (
                <li
                  key={r.id}
                  className="rounded-xl border border-white/[0.07] bg-black/30 px-3 py-3 font-mono text-[11px] text-slate-400 sm:px-4"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="text-[12px] font-semibold text-slate-200">{r.label || "(no label)"}</span>
                    <span className="text-slate-600">block {r.blockNumber.toString()}</span>
                  </div>
                  <p className="mt-2 break-all text-violet-300/90">
                    <span className="text-slate-600">instance </span>
                    <a className="underline hover:text-cyan-300" href={addressUrl(r.instance)} target="_blank" rel="noreferrer">
                      {r.instance}
                    </a>
                    <span className="ml-2 inline-flex align-middle">
                      <CopyBtn text={r.instance} />
                    </span>
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <a className="text-violet-400/90 underline hover:text-violet-300" href={txUrl(r.txHash)} target="_blank" rel="noreferrer">
                      Tx ↗
                    </a>
                    <Link
                      href={`/inspector?address=${encodeURIComponent(r.instance)}&kind=simple`}
                      className="rounded-lg border border-violet-500/25 bg-violet-950/20 px-2 py-1 text-[10px] uppercase tracking-wide text-violet-200/90 hover:border-violet-400/40"
                    >
                      Inspector →
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      )}
    </PageShell>
  );
}
