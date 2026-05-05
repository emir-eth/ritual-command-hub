"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useReadContract } from "wagmi";
import { addressUrl, txUrl } from "@/lib/chain";
import {
  aggregateFromChainRows,
  topUsersByActivity,
  type GlobalCounts,
  type UserCounts,
} from "@/lib/activity-stats";
import { loadLeaderboardUsers, saveLeaderboardUsers } from "@/lib/activity-leaderboard-cache";
import { useActivityFeed } from "@/hooks/use-activity-feed";
import { useGmGnNetworkTotals } from "@/hooks/use-gm-gn-network-totals";
import { CONTRACTS, hasAIActionLog, hasGuestbook, hasGm, hasWen } from "@/lib/contracts";
import { ritualAIActionLogAbi, ritualGuestbookAbi, ritualWenAbi } from "@/lib/abis";
import { formatDistanceToNow } from "@/lib/time";
import { PageShell } from "@/components/shell/PageShell";
import { Button, Card } from "@/components/ui";

function totalFromGlobals(g: GlobalCounts) {
  return g.gm + g.gn + g.wen + g.gRitual + g.guestbook + g.deploy + g.ai;
}

function shortAddr(a: string) {
  if (a.length < 12) return a;
  return `${a.slice(0, 6)}…${a.slice(-4)}`;
}

function StatCard({
  label,
  value,
  loading,
  caption,
  tone = "violet",
}: {
  label: string;
  value: number | bigint | null;
  loading?: boolean;
  caption?: string;
  tone?: "violet" | "emerald" | "cyan" | "amber" | "rose" | "sky";
}) {
  const glow =
    tone === "emerald"
      ? "shadow-[0_0_40px_-12px_rgba(52,211,153,0.35)]"
      : tone === "cyan"
        ? "shadow-[0_0_40px_-12px_rgba(34,211,238,0.3)]"
        : tone === "amber"
          ? "shadow-[0_0_40px_-12px_rgba(251,191,36,0.28)]"
          : tone === "rose"
            ? "shadow-[0_0_40px_-12px_rgba(251,113,133,0.28)]"
            : tone === "sky"
              ? "shadow-[0_0_40px_-12px_rgba(56,189,248,0.28)]"
              : "shadow-[0_0_40px_-12px_rgba(167,139,250,0.35)]";
  const border =
    tone === "emerald"
      ? "border-emerald-500/20"
      : tone === "cyan"
        ? "border-cyan-500/20"
        : tone === "amber"
          ? "border-amber-500/20"
          : tone === "rose"
            ? "border-rose-500/20"
            : tone === "sky"
              ? "border-sky-500/20"
              : "border-violet-500/20";
  const display =
    loading ? "…" : value === null ? "—" : typeof value === "bigint" ? value.toString() : String(value);

  return (
    <Card className={`!p-4 ${border} bg-gradient-to-b from-white/[0.04] to-transparent ${glow}`}>
      <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-slate-500">{label}</p>
      <p className="mt-2 font-display text-3xl tabular-nums tracking-tight text-slate-100">{display}</p>
      {caption ? <p className="mt-1 font-mono text-[9px] uppercase tracking-wide text-slate-600">{caption}</p> : null}
    </Card>
  );
}

function BreakdownBar({ label, count, max }: { label: string; count: number; max: number }) {
  const pct = max > 0 ? Math.round((count / max) * 100) : 0;
  return (
    <div>
      <div className="flex items-baseline justify-between gap-2 font-mono text-[11px]">
        <span className="text-slate-400">{label}</span>
        <span className="tabular-nums text-slate-200">{count}</span>
      </div>
      <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-white/[0.06]">
        <div
          className="h-full rounded-full bg-gradient-to-r from-violet-600/90 to-cyan-400/80 transition-[width] duration-500"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

export default function AnalyticsPage() {
  const { chainRows, loading, error, refetch, hasAnyContract } = useActivityFeed();
  const { gmTotal, gnTotal, lastUpdatedMs, loading: gmGnLoading, error: gmGnError, refetch: refetchGmGn } =
    useGmGnNetworkTotals();

  const wenAddr = CONTRACTS.ritualWen;
  const { data: totalWen, isLoading: twLoading, refetch: refetchTw } = useReadContract({
    address: wenAddr,
    abi: ritualWenAbi,
    functionName: "totalWen",
    query: { enabled: Boolean(wenAddr && hasWen()) },
  });
  const { data: totalGRitual, isLoading: tgLoading, refetch: refetchTg } = useReadContract({
    address: wenAddr,
    abi: ritualWenAbi,
    functionName: "totalGRitual",
    query: { enabled: Boolean(wenAddr && hasWen()) },
  });

  const gbAddr = CONTRACTS.ritualGuestbook;
  const { data: messageCount, isLoading: gbLoading, refetch: refetchGb } = useReadContract({
    address: gbAddr,
    abi: ritualGuestbookAbi,
    functionName: "messageCount",
    query: { enabled: Boolean(gbAddr && hasGuestbook()) },
  });

  const aiAddr = CONTRACTS.ritualAIActionLog;
  const { data: actionCount, isLoading: aiLoading, refetch: refetchAi } = useReadContract({
    address: aiAddr,
    abi: ritualAIActionLogAbi,
    functionName: "actionCount",
    query: { enabled: Boolean(aiAddr && hasAIActionLog()) },
  });

  const { globals, users, recent } = useMemo(() => aggregateFromChainRows(chainRows), [chainRows]);
  const [savedUsers, setSavedUsers] = useState<UserCounts[]>(() => loadLeaderboardUsers());

  useEffect(() => {
    if (users.length > 0) {
      saveLeaderboardUsers(users);
      setSavedUsers(users);
    }
  }, [users]);

  const rankingUsers = users.length > 0 ? users : savedUsers;
  const topActivity = useMemo(() => topUsersByActivity(rankingUsers, 5), [rankingUsers]);

  const breakdownMax = useMemo(() => {
    const g: GlobalCounts = globals;
    return Math.max(g.gm, g.gn, g.wen, g.gRitual, g.guestbook, g.deploy, g.ai, 1);
  }, [globals]);

  function refreshAll() {
    void refetch();
    void refetchGmGn();
    void refetchTw();
    void refetchTg();
    void refetchGb();
    void refetchAi();
  }

  return (
    <PageShell
      eyebrow="Stats"
      title="On-chain analytics"
      description="On-chain counters for Wen, guestbook, AI, and GM/GN-style activity. Breakdown bars follow the same hub scan as Activity; deploy totals are window-only here."
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="font-mono text-[10px] uppercase tracking-wider text-slate-600">
          Feeding on: GMSent · GNSent · WenSent · GRitualSent · MessageWritten · ContractDeployed · AIActionLogged
        </p>
        <Button variant="ghost" className="!px-3 !py-1.5 text-[11px]" type="button" onClick={() => refreshAll()}>
          Refresh data
        </Button>
      </div>

      {!hasAnyContract && !loading && (
        <Card className="!p-4 mt-4 border-amber-500/20 bg-amber-950/10">
          <p className="text-[13px] text-amber-100/90">
            No main Ritual contracts are hooked up for analytics on this site yet — Activity will look quiet too until they are.
          </p>
        </Card>
      )}

      {loading && <p className="mt-6 font-mono text-[12px] text-slate-500">Loading chain events…</p>}
      {error && (
        <p className="mt-6 text-[13px] text-rose-200/90" title={error}>
          {error}
        </p>
      )}
      {gmGnError && (
        <p className="mt-2 text-[12px] text-amber-200/90" title={gmGnError}>
          GM/GN network totals: {gmGnError}
        </p>
      )}
      {!gmGnError && hasGm() && (
        <p className="mt-2 font-mono text-[10px] text-slate-600">
          GM/GN last updated: {lastUpdatedMs ? formatDistanceToNow(lastUpdatedMs) : gmGnLoading ? "updating…" : "—"}
        </p>
      )}

      <section className="mt-8 space-y-4">
        <h2 className="font-mono text-[10px] font-semibold uppercase tracking-widest text-slate-500">
          On-chain totals
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-7">
          <StatCard
            label="Total GM"
            value={hasGm() ? gmTotal : null}
            loading={hasGm() && gmGnLoading}
            tone="violet"
          />
          <StatCard
            label="Total GN"
            value={hasGm() ? gnTotal : null}
            loading={hasGm() && gmGnLoading}
            tone="cyan"
          />
          <StatCard
            label="Total Wen"
            value={hasWen() && totalWen !== undefined ? totalWen : null}
            loading={hasWen() && twLoading}
            tone="sky"
          />
          <StatCard
            label="Total gRitual"
            value={hasWen() && totalGRitual !== undefined ? totalGRitual : null}
            loading={hasWen() && tgLoading}
            tone="rose"
          />
          <StatCard
            label="Guestbook messages"
            value={hasGuestbook() && messageCount !== undefined ? messageCount : null}
            loading={hasGuestbook() && gbLoading}
            tone="emerald"
          />
          <StatCard
            label="AI actions"
            value={hasAIActionLog() && actionCount !== undefined ? actionCount : null}
            loading={hasAIActionLog() && aiLoading}
            tone="amber"
          />
          <StatCard
            label="Deploys"
            value={globals.deploy}
            caption="≈350k block window only"
            tone="rose"
          />
        </div>
      </section>

      <section className="mt-10">
        <Card className="!p-5">
          <h2 className="font-mono text-[10px] font-semibold uppercase tracking-widest text-slate-500">
            Activity breakdown
          </h2>
          <p className="mt-1 text-[12px] text-slate-500">
            Event counts in the current scan window (differs from all-time totals above; factory has no single deploy
            counter in-app).
          </p>
          <div className="mt-5 grid max-w-xl gap-4">
            <BreakdownBar label="GM" count={globals.gm} max={breakdownMax} />
            <BreakdownBar label="GN" count={globals.gn} max={breakdownMax} />
            <BreakdownBar label="Wen" count={globals.wen} max={breakdownMax} />
            <BreakdownBar label="gRitual" count={globals.gRitual} max={breakdownMax} />
            <BreakdownBar label="Guestbook" count={globals.guestbook} max={breakdownMax} />
            <BreakdownBar label="Deploy" count={globals.deploy} max={breakdownMax} />
            <BreakdownBar label="AI" count={globals.ai} max={breakdownMax} />
          </div>
          {!loading && totalFromGlobals(globals) === 0 && hasAnyContract && (
            <p className="mt-6 text-[13px] text-slate-500">No matching on-chain events in this window yet.</p>
          )}
        </Card>
      </section>

      <section className="mt-10">
        <Card className="!p-5">
          <h2 className="font-mono text-[10px] font-semibold uppercase tracking-widest text-slate-500">
            Top users by activity
          </h2>
          <p className="mt-1 text-[12px] text-slate-500">
            Ranked by total hub events (all types) from the same merged Activity data this browser keeps—live scan plus
            cache.
          </p>
          {users.length === 0 && savedUsers.length > 0 && (
            <p className="mt-2 text-[11px] text-slate-600">
              Showing the last saved rankings from this browser until the next successful chain scan.
            </p>
          )}
          <ul className="mt-4 space-y-3">
            {topActivity.length === 0 && !loading && (
              <li className="rounded-lg border border-dashed border-white/[0.08] px-3 py-6 text-center text-[13px] text-slate-600">
                No addresses with activity yet. Open Activity once after hub usage to build the local cache.
              </li>
            )}
            {topActivity.map((u, i) => (
              <li
                key={u.address}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[0.06] bg-black/30 px-3 py-2.5 font-mono text-[11px]"
              >
                <span className="text-slate-500">#{i + 1}</span>
                <a
                  className="text-violet-300 hover:text-cyan-300"
                  href={addressUrl(u.address)}
                  target="_blank"
                  rel="noreferrer"
                >
                  {shortAddr(u.address)}
                </a>
                <span className="text-slate-400">
                  GM {u.gm} · GN {u.gn} · W {u.wen} · gR {u.gRitual} · GB {u.guestbook} · D {u.deploy} · AI {u.ai}
                </span>
                <span className="rounded border border-white/[0.1] px-2 py-0.5 text-[10px] uppercase tracking-wide text-slate-300">
                  {u.gm + u.gn + u.wen + u.gRitual + u.guestbook + u.deploy + u.ai} events
                </span>
              </li>
            ))}
          </ul>
        </Card>
      </section>

      <section className="mt-10">
        <Card className="!p-5">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="font-mono text-[10px] font-semibold uppercase tracking-widest text-slate-500">
                Recent on-chain
              </h2>
              <p className="mt-1 text-[12px] text-slate-500">Latest on-chain events (same ordering as Activity).</p>
            </div>
            <Link href="/activity" className="font-mono text-[10px] text-violet-400/90 hover:text-violet-300">
              Full feed →
            </Link>
          </div>
          <ul className="mt-4 space-y-2">
            {recent.length === 0 && !loading && (
              <li className="rounded-lg border border-dashed border-white/[0.08] px-3 py-6 text-center text-[13px] text-slate-600">
                Nothing to show yet.
              </li>
            )}
            {recent.map((r) => (
              <li
                key={r.id}
                className="rounded-xl border border-white/[0.06] bg-black/25 px-3 py-2 font-mono text-[11px] text-slate-400"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-slate-200">{r.title}</span>
                  {r.actor && (
                    <a
                      className="text-slate-500 hover:text-slate-300"
                      href={addressUrl(r.actor)}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {shortAddr(r.actor)}
                    </a>
                  )}
                </div>
                <a className="mt-1 inline-block text-violet-400/90 hover:text-cyan-300" href={txUrl(r.txHash)} target="_blank" rel="noreferrer">
                  tx ↗
                </a>
              </li>
            ))}
          </ul>
        </Card>
      </section>
    </PageShell>
  );
}
