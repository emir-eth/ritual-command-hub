"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useAccount } from "wagmi";
import { getAddress, type Hex } from "viem";
import { addressUrl } from "@/lib/chain";
import {
  aggregateFromChainRows,
  getUserCounts,
  hubScore,
  topUsersByScore,
  type UserCounts,
} from "@/lib/activity-stats";
import { loadLeaderboardUsers, saveLeaderboardUsers } from "@/lib/activity-leaderboard-cache";
import { useActivityFeed } from "@/hooks/use-activity-feed";
import { PageShell } from "@/components/shell/PageShell";
import { Button, Card } from "@/components/ui";

function shortAddr(a: string) {
  if (a.length < 12) return a;
  return `${a.slice(0, 6)}…${a.slice(-4)}`;
}

function zeroUser(addr: Hex): UserCounts {
  return { address: addr, gm: 0, gn: 0, wen: 0, gRitual: 0, guestbook: 0, deploy: 0, ai: 0 };
}

const BADGES = [
  { id: "gm", label: "GM Starter", need: "≥ 10 GM", test: (u: UserCounts) => u.gm >= 10, icon: "◆" },
  { id: "wen", label: "Wen Caller", need: "≥ 5 Wen", test: (u: UserCounts) => u.wen >= 5, icon: "◇" },
  {
    id: "gritual",
    label: "gRitual Believer",
    need: "≥ 3 gRitual",
    test: (u: UserCounts) => u.gRitual >= 3,
    icon: "◎",
  },
  { id: "writer", label: "Writer", need: "≥ 5 guestbook", test: (u: UserCounts) => u.guestbook >= 5, icon: "✎" },
  { id: "builder", label: "Builder", need: "≥ 1 deploy", test: (u: UserCounts) => u.deploy >= 1, icon: "⌂" },
  { id: "ai", label: "AI User", need: "≥ 3 AI logs", test: (u: UserCounts) => u.ai >= 3, icon: "▣" },
] as const;

export default function HubScorePage() {
  const { address, isConnected } = useAccount();
  const { chainRows, loading, error, refetch, hasAnyContract } = useActivityFeed();

  const { users } = useMemo(() => aggregateFromChainRows(chainRows), [chainRows]);
  const [savedUsers, setSavedUsers] = useState<UserCounts[]>(() => loadLeaderboardUsers());

  useEffect(() => {
    if (users.length > 0) {
      saveLeaderboardUsers(users);
      setSavedUsers(users);
    }
  }, [users]);

  const rankingUsers = users.length > 0 ? users : savedUsers;
  const leaderboard = useMemo(() => topUsersByScore(rankingUsers, 5), [rankingUsers]);

  const mine = useMemo((): UserCounts | null => {
    if (!address) return null;
    const a = getAddress(address) as Hex;
    return getUserCounts(rankingUsers, a) ?? zeroUser(a);
  }, [rankingUsers, address]);

  const score = mine ? hubScore(mine) : 0;

  return (
    <PageShell
      eyebrow="Playful"
      title="Hub Score"
      description="Toy scorecard from the same Activity window: GM+GN+Wen, double weight on gRitual and guestbook, AI and deploy weighted up. Same raw counts as Analytics — a fun hub score, not an on-chain reputation layer."
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="font-mono text-[10px] uppercase tracking-wider text-slate-600">
          Same recent window as Activity · connect a wallet to see your row
        </p>
        <Button variant="ghost" className="!px-3 !py-1.5 text-[11px]" type="button" onClick={() => void refetch()}>
          Refresh data
        </Button>
      </div>

      {!hasAnyContract && !loading && (
        <Card className="!p-4 mt-4 border-amber-500/20 bg-amber-950/10">
          <p className="text-[13px] text-amber-100/90">
            No main Ritual contracts are hooked up here yet — once Activity is pulling chain rows, this board fills in too.
          </p>
        </Card>
      )}

      {loading && <p className="mt-6 font-mono text-[12px] text-slate-500">Loading chain events…</p>}
      {error && (
        <p className="mt-6 text-[13px] text-rose-200/90" title={error}>
          {error}
        </p>
      )}

      <section className="mt-8">
        <Card className="!overflow-hidden !p-0 border border-violet-500/15 bg-gradient-to-br from-violet-950/25 via-[#080810] to-cyan-950/10 shadow-[0_0_60px_-20px_rgba(124,58,237,0.25)]">
          <div className="border-b border-white/[0.06] px-5 py-4">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-violet-300/80">You</p>
            {!isConnected || !address ? (
              <p className="mt-3 text-[14px] text-slate-500">Connect a wallet to see your hub score and badges.</p>
            ) : (
              <>
                <p className="mt-2 break-all font-mono text-[12px] text-slate-400">{address}</p>
                <p className="mt-4 font-display text-5xl tabular-nums tracking-tight text-slate-50">{score}</p>
                <p className="mt-1 font-mono text-[11px] text-slate-500">hub score (this window only)</p>
                {mine && (
                  <p className="mt-3 max-w-xl text-[12px] leading-relaxed text-slate-500">
                    GM {mine.gm} · GN {mine.gn} · Wen {mine.wen} · gRitual {mine.gRitual} · Guestbook {mine.guestbook} · AI{" "}
                    {mine.ai} · Deploy {mine.deploy}
                  </p>
                )}
              </>
            )}
          </div>
        </Card>
      </section>

      {mine && (
        <section className="mt-10">
          <h2 className="font-mono text-[10px] font-semibold uppercase tracking-widest text-slate-500">
            Your activity
          </h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-7">
            {(
              [
                ["GM", mine.gm],
                ["GN", mine.gn],
                ["Wen", mine.wen],
                ["gRitual", mine.gRitual],
                ["Guestbook", mine.guestbook],
                ["AI", mine.ai],
                ["Deploy", mine.deploy],
              ] as const
            ).map(([label, n]) => (
              <Card key={label} className="!p-3 border border-white/[0.06] bg-black/30">
                <p className="font-mono text-[10px] uppercase tracking-wider text-slate-500">{label}</p>
                <p className="mt-1 font-display text-2xl tabular-nums text-slate-100">{n}</p>
              </Card>
            ))}
          </div>
        </section>
      )}

      <section className="mt-10">
        <h2 className="font-mono text-[10px] font-semibold uppercase tracking-widest text-slate-500">Badges</h2>
        <p className="mt-1 text-[12px] text-slate-500">Unlocked from your counts in the scan window.</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {BADGES.map((b) => {
            const unlocked = mine ? b.test(mine) : false;
            return (
              <Card
                key={b.id}
                className={`!p-4 transition ${
                  unlocked
                    ? "border-emerald-500/30 bg-emerald-950/20 shadow-[0_0_32px_-12px_rgba(52,211,153,0.25)]"
                    : "border-white/[0.05] bg-black/20 opacity-55"
                }`}
              >
                <span className="font-mono text-2xl text-slate-300">{b.icon}</span>
                <p className="mt-2 font-mono text-[11px] font-semibold uppercase tracking-wide text-slate-200">{b.label}</p>
                <p className="mt-1 font-mono text-[10px] text-slate-500">{b.need}</p>
                <p className={`mt-2 font-mono text-[9px] uppercase ${unlocked ? "text-emerald-400/90" : "text-slate-600"}`}>
                  {unlocked ? "Unlocked" : "Locked"}
                </p>
              </Card>
            );
          })}
        </div>
      </section>

      <section className="mt-10">
        <Card className="!p-5">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="font-mono text-[10px] font-semibold uppercase tracking-widest text-slate-500">Leaderboard</h2>
              <p className="mt-1 text-[12px] text-slate-500">
                Top 5 by hub score from the same merged Activity data (live scan plus this browser’s cache).
              </p>
            </div>
            <Link href="/analytics" className="font-mono text-[10px] text-violet-400/90 hover:text-violet-300">
              Raw counts →
            </Link>
          </div>
          {users.length === 0 && savedUsers.length > 0 && (
            <p className="mt-3 text-[11px] text-slate-600">
              Showing the last saved rankings from this browser until the next successful chain scan.
            </p>
          )}
          <ul className="mt-4 space-y-3">
            {leaderboard.length === 0 && !loading && (
              <li className="rounded-lg border border-dashed border-white/[0.08] px-3 py-6 text-center text-[13px] text-slate-600">
                No hub-scored addresses yet. Open Activity once after hub usage to build the local cache.
              </li>
            )}
            {leaderboard.map((u, i) => (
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
                <span className="tabular-nums text-lg text-slate-100">{hubScore(u)}</span>
                <span className="text-[10px] text-slate-500">
                  GM{u.gm} GN{u.gn} W{u.wen} gR{u.gRitual} GB{u.guestbook} AI{u.ai} D{u.deploy}
                </span>
              </li>
            ))}
          </ul>
        </Card>
      </section>
    </PageShell>
  );
}
