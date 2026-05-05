"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { txUrl, addressUrl } from "@/lib/chain";
import { aggregateFromChainRows } from "@/lib/activity-stats";
import { saveLeaderboardUsers } from "@/lib/activity-leaderboard-cache";
import { useActivityFeed, type ActivityFilterChip } from "@/hooks/use-activity-feed";
import { Button, Card } from "@/components/ui";

const CHIPS: { id: ActivityFilterChip; label: string }[] = [
  { id: "all", label: "All" },
  { id: "gm", label: "GM/GN" },
  { id: "wen", label: "Wen / gRitual" },
  { id: "guestbook", label: "Guestbook" },
  { id: "deploy", label: "Deploy" },
  { id: "ai", label: "AI" },
];

type ActivityFeedPanelProps = {
  limit?: number;
  compact?: boolean;
};

export function ActivityFeedPanel({ limit, compact }: ActivityFeedPanelProps) {
  const [chip, setChip] = useState<ActivityFilterChip>("all");
  const { filterRows, chainRows, loading, error, refetch, hasAnyContract } = useActivityFeed();
  const { users: leaderboardUsers } = useMemo(() => aggregateFromChainRows(chainRows), [chainRows]);
  useEffect(() => {
    if (leaderboardUsers.length > 0) saveLeaderboardUsers(leaderboardUsers);
  }, [leaderboardUsers]);
  const rows = filterRows(chip);
  const shown = limit !== undefined ? rows.slice(0, limit) : rows;

  return (
    <Card className={`!p-4 ${compact ? "" : "!p-5"}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-emerald-400/85">Live events</p>
          {!compact ? (
            <>
              <h3 className="mt-1 font-display text-base text-slate-100">Activity</h3>
              <p className="mt-1 max-w-xl text-[12px] leading-relaxed text-slate-500">
                <strong className="text-slate-400">On-chain rows</strong> pair each refresh with a{" "}
                <strong className="text-slate-400">local cache</strong> (thousands of decoded events) so older hub activity
                does not quietly disappear when the chain moves. <strong className="text-slate-400">Wallet-side</strong>{" "}
                lines are only what this app recorded from your wallet here.
              </p>
            </>
          ) : (
            <p className="mt-0.5 font-mono text-[10px] uppercase tracking-wider text-slate-600">Chain · cache · wallet</p>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="ghost"
            className="!px-2 !py-1.5 text-[11px]"
            type="button"
            title="Refetch the latest chain slice and merge it into this browser’s cache"
            onClick={() => void refetch()}
          >
            Refresh
          </Button>
          {compact && (
            <Link href="/activity" className="font-mono text-[10px] text-violet-400/85 hover:text-violet-300">
              full feed →
            </Link>
          )}
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {CHIPS.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => setChip(c.id)}
            className={`rounded-full border px-2.5 py-1 font-mono text-[10px] uppercase tracking-wide transition ${
              chip === c.id
                ? "border-violet-400/50 bg-violet-500/15 text-violet-100"
                : "border-white/[0.08] text-slate-500 hover:border-white/15 hover:text-slate-300"
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      {!hasAnyContract && !loading && (
        <p className="mt-4 text-[13px] text-slate-500">
          No main Ritual contracts are wired for this site yet — <strong className="text-slate-400">All</strong> can still show wallet-side rows if this
          session logged any txs.
        </p>
      )}

      {loading && <p className="mt-4 font-mono text-[11px] text-slate-500">Loading chain events…</p>}
      {error && (
        <p className="mt-4 text-[13px] text-amber-200/90" title={error}>
          Chain fetch failed: {error}. Cached and wallet-side rows may still appear below.
        </p>
      )}

      <ul className={`mt-4 space-y-2 ${compact ? "max-h-56" : "max-h-[32rem]"} overflow-y-auto`}>
        {!loading && shown.length === 0 && (
          <li className="rounded-lg border border-dashed border-white/[0.08] px-3 py-6 text-center text-[13px] text-slate-600">
            No items for this filter.
          </li>
        )}
        {shown.map((r) => (
          <li
            key={r.id}
            className="rounded-xl border border-white/[0.06] bg-black/25 px-3 py-2.5 font-mono text-[11px] text-slate-400"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-slate-200">{r.title}</span>
              <span className="rounded border border-white/[0.08] px-1.5 py-0.5 text-[9px] uppercase tracking-wider text-slate-500">
                {r.chip === "local" ? "wallet" : r.chip}
              </span>
            </div>
            <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px]">
              {r.wallet && <span title="Wallet">{r.wallet}</span>}
              {r.timestampMs !== undefined && (
                <span className="text-slate-600">{new Date(r.timestampMs).toISOString()}</span>
              )}
              {r.blockNumber !== undefined && (
                <span className="text-slate-600">block {r.blockNumber.toString()}</span>
              )}
            </div>
            {r.detail && <p className="mt-1 line-clamp-2 text-[10px] text-slate-600">{r.detail}</p>}
            <div className="mt-2 flex flex-wrap gap-2">
              <a
                href={txUrl(r.txHash)}
                target="_blank"
                rel="noreferrer"
                className="text-violet-400/90 hover:text-cyan-300/90"
              >
                tx ↗
              </a>
              {r.contractAddress && (
                <a
                  href={addressUrl(r.contractAddress)}
                  target="_blank"
                  rel="noreferrer"
                  className="text-slate-500 hover:text-slate-300"
                >
                  contract ↗
                </a>
              )}
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
}
