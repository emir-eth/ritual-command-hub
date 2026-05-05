"use client";

import { useCallback, useEffect, useState } from "react";
import { usePublicClient } from "wagmi";
import { CONTRACTS, getRitualGMLogsScanFromBlock } from "@/lib/contracts";
import { HUB_GETLOGS_CHUNK_BLOCKS, ritualTestnet } from "@/lib/chain";
import { getEventLogsChunkedRange, gmSentEvent, gnSentEvent } from "@/lib/hub-getlogs";

/**
 * Network GM/GN counts from RitualGM logs (one log per send). No global getter on-chain.
 * Scans `getRitualGMLogsScanFromBlock(latest)` → `latest` in small `getLogs` chunks (RPC-safe).
 * Default lower bound matches Activity’s ~350k lookback; set `NEXT_PUBLIC_RITUAL_GM_FROM_BLOCK` for full history from deploy.
 */
export function useGmGnNetworkTotals() {
  const publicClient = usePublicClient({ chainId: ritualTestnet.id });
  const gmAddr = CONTRACTS.ritualGM;
  const [gmTotal, setGmTotal] = useState<number | null>(null);
  const [gnTotal, setGnTotal] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchTotals = useCallback(async () => {
    if (!publicClient || !gmAddr) {
      setGmTotal(null);
      setGnTotal(null);
      setError(null);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const latest = await publicClient.getBlockNumber();
      const fromBlock = getRitualGMLogsScanFromBlock(latest);
      const chunk = HUB_GETLOGS_CHUNK_BLOCKS;
      const [gmLogs, gnLogs] = await Promise.all([
        getEventLogsChunkedRange(publicClient, {
          address: gmAddr,
          event: gmSentEvent,
          fromBlock,
          toBlock: latest,
          maxBlockSpan: chunk,
        }),
        getEventLogsChunkedRange(publicClient, {
          address: gmAddr,
          event: gnSentEvent,
          fromBlock,
          toBlock: latest,
          maxBlockSpan: chunk,
        }),
      ]);
      setGmTotal(gmLogs.length);
      setGnTotal(gnLogs.length);
    } catch (e) {
      setGmTotal(null);
      setGnTotal(null);
      setError(e instanceof Error ? e.message : "Could not load GM/GN network totals");
    } finally {
      setLoading(false);
    }
  }, [publicClient, gmAddr]);

  useEffect(() => {
    void fetchTotals();
  }, [fetchTotals]);

  return { gmTotal, gnTotal, loading, error, refetch: fetchTotals };
}
