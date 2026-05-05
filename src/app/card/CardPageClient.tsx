"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { getAddress, type Hex } from "viem";
import { useAccount } from "wagmi";
import { PageShell } from "@/components/shell/PageShell";
import { Button, Card } from "@/components/ui";
import {
  aggregateFromChainRows,
  getUserCounts,
  hubScore,
  type UserCounts,
} from "@/lib/activity-stats";
import {
  buildShareCardOgQuery,
  parseShareCardSearchParams,
  sanitizeDiscordHandle,
  sanitizeTag,
  sanitizeXHandle,
  shareCardStatsFromCounts,
} from "@/lib/share-card-params";
import { useActivityFeed } from "@/hooks/use-activity-feed";

function zeroUser(addr: Hex): UserCounts {
  return { address: addr, gm: 0, gn: 0, wen: 0, gRitual: 0, guestbook: 0, deploy: 0, ai: 0 };
}

export function CardPageClient() {
  const searchParams = useSearchParams();
  const { address } = useAccount();
  const { chainRows } = useActivityFeed();
  const [x, setX] = useState("");
  const [dc, setDc] = useState("");
  const [tag, setTag] = useState("");
  const [showWallet, setShowWallet] = useState(false);
  const [origin, setOrigin] = useState("");
  const [imgFailed, setImgFailed] = useState(false);
  const [downloadState, setDownloadState] = useState<"idle" | "loading" | "done">("idle");

  const spKey = searchParams.toString();

  useEffect(() => {
    setOrigin(typeof window !== "undefined" ? window.location.origin : "");
  }, []);

  useEffect(() => {
    const p = parseShareCardSearchParams({
      x: searchParams.get("x") ?? "",
      dc: searchParams.get("dc") ?? "",
      tag: searchParams.get("tag") ?? "",
      wa: searchParams.get("wa") ?? "",
      rs: searchParams.get("rs") ?? "",
      gm: searchParams.get("gm") ?? "",
      gn: searchParams.get("gn") ?? "",
      wen: searchParams.get("wen") ?? "",
      gr: searchParams.get("gr") ?? "",
      gb: searchParams.get("gb") ?? "",
      ai: searchParams.get("ai") ?? "",
      dp: searchParams.get("dp") ?? "",
    });
    setX(p.x);
    setDc(p.dc);
    setTag(p.tag);
    setShowWallet(Boolean(p.wallet));
  }, [spKey, searchParams]);

  const parsedUrl = useMemo(
    () =>
      parseShareCardSearchParams(
        Object.fromEntries(searchParams.entries()) as Record<string, string | string[] | undefined>,
      ),
    [searchParams],
  );

  const modelForQuery = useMemo(
    () => ({
      x: sanitizeXHandle(x),
      dc: sanitizeDiscordHandle(dc),
      tag: sanitizeTag(tag),
      wallet: showWallet && address ? address.toLowerCase() : "",
    }),
    [x, dc, tag, showWallet, address],
  );

  const { users } = useMemo(() => aggregateFromChainRows(chainRows), [chainRows]);
  const mine = useMemo((): UserCounts | null => {
    if (!address) return null;
    const a = getAddress(address) as Hex;
    return getUserCounts(users, a) ?? zeroUser(a);
  }, [users, address]);

  const liveStats = useMemo(() => {
    if (!mine) return null;
    return shareCardStatsFromCounts(mine, hubScore(mine));
  }, [mine]);

  const ogModel = useMemo(
    () => ({ ...modelForQuery, stats: liveStats ?? parsedUrl.stats }),
    [modelForQuery, liveStats, parsedUrl.stats],
  );

  const ogQuery = buildShareCardOgQuery(ogModel);
  const ogSrc = `/card/og${ogQuery}`;
  const ogAbsolute = origin ? `${origin}${ogSrc}` : ogSrc;

  useEffect(() => {
    setImgFailed(false);
  }, [ogAbsolute]);

  const downloadCard = useCallback(async () => {
    if (!origin) return;
    setDownloadState("loading");
    try {
      const res = await fetch(ogAbsolute);
      if (!res.ok) throw new Error(String(res.status));
      const blob = await res.blob();
      const slug = [modelForQuery.x, modelForQuery.dc].filter(Boolean).join("-") || "ritual";
      const a = document.createElement("a");
      const href = URL.createObjectURL(blob);
      a.href = href;
      a.download = `ritual-card-${slug}.png`;
      a.rel = "noopener";
      a.click();
      URL.revokeObjectURL(href);
      setDownloadState("done");
      window.setTimeout(() => setDownloadState("idle"), 1600);
    } catch {
      setDownloadState("idle");
    }
  }, [origin, ogAbsolute, modelForQuery.x, modelForQuery.dc]);

  return (
    <PageShell
      eyebrow="Share"
      title="Share Card"
      description="Edit your handles and optional line, then download the PNG. With a connected wallet, hub stats are included automatically."
    >
      <Card className="!p-5">
        <div className="grid gap-4 md:grid-cols-2">
          <label className="block md:col-span-1">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500">X handle</span>
            <input
              className="mt-2 w-full rounded-xl border border-white/10 bg-[#05050a]/90 px-3 py-2.5 font-mono text-[14px] text-slate-200 placeholder:text-slate-600 focus:border-violet-400/35 focus:outline-none focus:ring-1 focus:ring-violet-400/25"
              placeholder="without @"
              value={x}
              onChange={(e) => setX(e.target.value)}
              autoComplete="off"
            />
          </label>
          <label className="block md:col-span-1">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500">Discord</span>
            <input
              className="mt-2 w-full rounded-xl border border-white/10 bg-[#05050a]/90 px-3 py-2.5 font-mono text-[14px] text-slate-200 placeholder:text-slate-600 focus:border-violet-400/35 focus:outline-none focus:ring-1 focus:ring-violet-400/25"
              placeholder="username"
              value={dc}
              onChange={(e) => setDc(e.target.value)}
              autoComplete="off"
            />
          </label>
          <label className="block md:col-span-2">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500">
              Optional line (on the card)
            </span>
            <input
              className="mt-2 w-full rounded-xl border border-white/10 bg-[#05050a]/90 px-3 py-2.5 text-[14px] text-slate-200 placeholder:text-slate-600 focus:border-violet-400/35 focus:outline-none focus:ring-1 focus:ring-violet-400/25"
              placeholder="Short tagline or ritual line"
              value={tag}
              onChange={(e) => setTag(e.target.value)}
              maxLength={100}
            />
          </label>
        </div>

        <label className="mt-4 flex cursor-pointer items-center gap-2 text-[13px] text-slate-400">
          <input
            type="checkbox"
            className="rounded border-white/20 bg-black/40 text-violet-500 focus:ring-violet-400/40"
            checked={showWallet}
            onChange={(e) => setShowWallet(e.target.checked)}
            disabled={!address}
          />
          <span>Include connected wallet on the card {address ? "" : "(connect a wallet first)"}</span>
        </label>

        <div className="mt-5">
          <Button
            type="button"
            onClick={() => void downloadCard()}
            disabled={!origin || downloadState === "loading"}
          >
            {downloadState === "loading" ? "Downloading…" : downloadState === "done" ? "Saved" : "Download card"}
          </Button>
        </div>
      </Card>

      <Card className="!overflow-hidden !p-0 border border-violet-500/20 bg-gradient-to-b from-[#0a0a12] to-[#050508] shadow-[0_0_48px_-12px_rgba(124,58,250,0.35)]">
        <div className="border-b border-white/[0.06] px-5 py-3">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-violet-300/80">Preview</p>
          <p className="mt-0.5 text-[11px] text-slate-500">1200 × 630 PNG</p>
        </div>
        <div className="p-4 md:p-6">
          <div className="overflow-hidden rounded-2xl border border-white/[0.1] bg-black/50 ring-1 ring-white/[0.04]">
            {!imgFailed ? (
              <img
                key={ogAbsolute}
                src={ogAbsolute}
                alt="Share Card preview"
                className="h-auto w-full max-w-full"
                width={1200}
                height={630}
                onError={() => setImgFailed(true)}
              />
            ) : (
              <div className="px-4 py-8 text-center text-[13px] text-amber-200/95">Preview could not be loaded.</div>
            )}
          </div>
        </div>
      </Card>
    </PageShell>
  );
}
