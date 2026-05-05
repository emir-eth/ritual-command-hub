"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useBlockNumber, usePublicClient } from "wagmi";
import { decodeEventLog, getAddress, type Hex, type Log } from "viem";
import { activityDecodeAbi } from "@/lib/abis";
import { CONTRACTS } from "@/lib/contracts";
import { HUB_GETLOGS_CHUNK_BLOCKS, HUB_GETLOGS_LOOKBACK_BLOCKS, ritualTestnet } from "@/lib/chain";
import { getHubLogsChunked } from "@/lib/hub-getlogs";
import { useTxHistory } from "@/context/tx-history";

const LOOKBACK_BLOCKS = HUB_GETLOGS_LOOKBACK_BLOCKS;

/** Persist decoded hub logs in the browser so rows stay visible across sessions (same device). */
const ACTIVITY_CHAIN_CACHE_MAX = 5000;
const ACTIVITY_CHAIN_CACHE_KEY = (chainId: number) => `ritual-hub:activity-chain:v2:${chainId}`;

function serializeChainRows(rows: ActivityRow[]): string {
  const payload = rows.map((r) => ({
    ...r,
    blockNumber: r.blockNumber !== undefined ? r.blockNumber.toString() : undefined,
  }));
  return JSON.stringify(payload);
}

function parseChainRows(json: string): ActivityRow[] {
  try {
    const raw = JSON.parse(json) as unknown;
    if (!Array.isArray(raw)) return [];
    const out: ActivityRow[] = [];
    for (const x of raw) {
      if (!x || typeof x !== "object") continue;
      const o = x as Record<string, unknown>;
      const id = o.id;
      const chip = o.chip;
      const title = o.title;
      const txHash = o.txHash;
      if (typeof id !== "string" || typeof chip !== "string" || typeof title !== "string" || typeof txHash !== "string")
        continue;
      const blockRaw = o.blockNumber;
      const row: ActivityRow = {
        id,
        chip: chip as ActivityRow["chip"],
        title,
        wallet: typeof o.wallet === "string" ? o.wallet : undefined,
        actor: typeof o.actor === "string" ? (o.actor as Hex) : undefined,
        eventKind: o.eventKind as ActivityRow["eventKind"] | undefined,
        txHash: txHash as Hex,
        blockNumber:
          typeof blockRaw === "string" && blockRaw.length > 0 ? BigInt(blockRaw) : undefined,
        logIndex: typeof o.logIndex === "number" ? o.logIndex : undefined,
        timestampMs: typeof o.timestampMs === "number" ? o.timestampMs : undefined,
        contractAddress: typeof o.contractAddress === "string" ? (o.contractAddress as Hex) : undefined,
        detail: typeof o.detail === "string" ? o.detail : undefined,
      };
      if (row.chip === "local") continue;
      out.push(row);
    }
    return out;
  } catch {
    return [];
  }
}

function readChainCache(chainId: number): ActivityRow[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(ACTIVITY_CHAIN_CACHE_KEY(chainId));
    if (!raw) return [];
    return parseChainRows(raw);
  } catch {
    return [];
  }
}

function writeChainCache(chainId: number, rows: ActivityRow[]) {
  if (typeof window === "undefined") return;
  const onlyChain = rows.filter((r) => r.chip !== "local");
  let trimmed = onlyChain.sort(sortRows).slice(0, ACTIVITY_CHAIN_CACHE_MAX);
  while (trimmed.length > 0) {
    try {
      localStorage.setItem(ACTIVITY_CHAIN_CACHE_KEY(chainId), serializeChainRows(trimmed));
      return;
    } catch {
      trimmed = trimmed.slice(0, Math.max(200, Math.floor(trimmed.length * 0.65)));
    }
  }
}

function mergeChainHistory(disk: ActivityRow[], fresh: ActivityRow[]): ActivityRow[] {
  const map = new Map<string, ActivityRow>();
  for (const r of disk) {
    if (r.chip !== "local") map.set(r.id, r);
  }
  for (const r of fresh) {
    if (r.chip !== "local") map.set(r.id, r);
  }
  return [...map.values()].sort(sortRows).slice(0, ACTIVITY_CHAIN_CACHE_MAX);
}

export type ActivityFilterChip = "all" | "gm" | "wen" | "guestbook" | "deploy" | "ai";

export type ActivityEventKind =
  | "gm_sent"
  | "gn_sent"
  | "wen_sent"
  | "gritual_sent"
  | "guestbook"
  | "deploy"
  | "ai";

export type ActivityRow = {
  id: string;
  chip: ActivityFilterChip | "local";
  title: string;
  wallet?: string;
  actor?: Hex;
  eventKind?: ActivityEventKind;
  txHash: Hex;
  blockNumber?: bigint;
  logIndex?: number;
  timestampMs?: number;
  contractAddress?: Hex;
  detail?: string;
};

function shortAddr(a: string) {
  const s = a.toLowerCase();
  if (s.length < 12) return s;
  return `${s.slice(0, 6)}…${s.slice(-4)}`;
}

function logToRow(log: Log, decoded: { eventName: string; args: Record<string, unknown> }): ActivityRow | null {
  const txHash = log.transactionHash ?? ("0x" as Hex);
  const blockNumber = log.blockNumber ?? undefined;
  const logIndex = log.logIndex !== undefined ? Number(log.logIndex) : undefined;
  const contractAddress = log.address as Hex;

  switch (decoded.eventName) {
    case "GMSent": {
      const user = decoded.args.user as string;
      const actor = getAddress(user) as Hex;
      const ts = Number(decoded.args.timestamp as bigint) * 1000;
      return {
        id: `${txHash}-${logIndex ?? 0}-gm`,
        chip: "gm",
        title: "GM sent",
        wallet: shortAddr(user),
        actor,
        eventKind: "gm_sent" as const,
        txHash: txHash as Hex,
        blockNumber,
        logIndex,
        timestampMs: ts,
        contractAddress,
        detail: `total ${(decoded.args.newTotal as bigint).toString()}`,
      };
    }
    case "GNSent": {
      const user = decoded.args.user as string;
      const actor = getAddress(user) as Hex;
      const ts = Number(decoded.args.timestamp as bigint) * 1000;
      return {
        id: `${txHash}-${logIndex ?? 0}-gn`,
        chip: "gm",
        title: "GN sent",
        wallet: shortAddr(user),
        actor,
        eventKind: "gn_sent" as const,
        txHash: txHash as Hex,
        blockNumber,
        logIndex,
        timestampMs: ts,
        contractAddress,
        detail: `total ${(decoded.args.newTotal as bigint).toString()}`,
      };
    }
    case "WenSent": {
      const user = decoded.args.user as string;
      const actor = getAddress(user) as Hex;
      const ts = Number(decoded.args.timestamp as bigint) * 1000;
      const userCount = (decoded.args.userCount as bigint).toString();
      const totalCount = (decoded.args.totalCount as bigint).toString();
      return {
        id: `${txHash}-${logIndex ?? 0}-wen`,
        chip: "wen",
        title: "Wen sent",
        wallet: shortAddr(user),
        actor,
        eventKind: "wen_sent" as const,
        txHash: txHash as Hex,
        blockNumber,
        logIndex,
        timestampMs: ts,
        contractAddress,
        detail: `you ${userCount} · global ${totalCount}`,
      };
    }
    case "GRitualSent": {
      const user = decoded.args.user as string;
      const actor = getAddress(user) as Hex;
      const ts = Number(decoded.args.timestamp as bigint) * 1000;
      const userCount = (decoded.args.userCount as bigint).toString();
      const totalCount = (decoded.args.totalCount as bigint).toString();
      return {
        id: `${txHash}-${logIndex ?? 0}-gri`,
        chip: "wen",
        title: "gRitual sent",
        wallet: shortAddr(user),
        actor,
        eventKind: "gritual_sent" as const,
        txHash: txHash as Hex,
        blockNumber,
        logIndex,
        timestampMs: ts,
        contractAddress,
        detail: `you ${userCount} · global ${totalCount}`,
      };
    }
    case "MessageWritten": {
      const author = decoded.args.author as string;
      const actor = getAddress(author) as Hex;
      const ts = Number(decoded.args.timestamp as bigint) * 1000;
      const text = (decoded.args.text as string) ?? "";
      return {
        id: `${txHash}-${logIndex ?? 0}-gb`,
        chip: "guestbook",
        title: "Guestbook message",
        wallet: shortAddr(author),
        actor,
        eventKind: "guestbook" as const,
        txHash: txHash as Hex,
        blockNumber,
        logIndex,
        timestampMs: ts,
        contractAddress,
        detail: text.length > 80 ? `${text.slice(0, 80)}…` : text,
      };
    }
    case "ContractDeployed": {
      const deployer = decoded.args.deployer as string;
      const actor = getAddress(deployer) as Hex;
      const instance = decoded.args.instance as string;
      const label = (decoded.args.label as string) ?? "";
      return {
        id: `${txHash}-${logIndex ?? 0}-dep`,
        chip: "deploy",
        title: "Factory deploy",
        wallet: shortAddr(deployer),
        actor,
        eventKind: "deploy" as const,
        txHash: txHash as Hex,
        blockNumber,
        logIndex,
        contractAddress,
        detail: `${label} → ${shortAddr(instance)}`,
      };
    }
    case "AIActionLogged": {
      const user = decoded.args.user as string;
      const actor = getAddress(user) as Hex;
      const ts = Number(decoded.args.timestamp as bigint) * 1000;
      const actionType = (decoded.args.actionType as string) ?? "";
      return {
        id: `${txHash}-${logIndex ?? 0}-ai`,
        chip: "ai",
        title: `AI · ${actionType}`,
        wallet: shortAddr(user),
        actor,
        eventKind: "ai" as const,
        txHash: txHash as Hex,
        blockNumber,
        logIndex,
        timestampMs: ts,
        contractAddress,
      };
    }
    default:
      return null;
  }
}

function decodeRows(logs: Log[]): ActivityRow[] {
  const rows: ActivityRow[] = [];
  for (const log of logs) {
    try {
      const decoded = decodeEventLog({
        abi: activityDecodeAbi,
        data: log.data,
        topics: log.topics,
      });
      if (!decoded.eventName) continue;
      const row = logToRow(log, decoded as { eventName: string; args: Record<string, unknown> });
      if (row) rows.push(row);
    } catch {
      /* non-matching log */
    }
  }
  return rows;
}

function sortRows(a: ActivityRow, b: ActivityRow) {
  const ta = a.timestampMs ?? 0;
  const tb = b.timestampMs ?? 0;
  if (ta !== tb) return tb - ta;
  const ba = a.blockNumber;
  const bb = b.blockNumber;
  if (ba !== undefined && bb !== undefined) {
    if (ba > bb) return -1;
    if (ba < bb) return 1;
  }
  return (b.logIndex ?? 0) - (a.logIndex ?? 0);
}

export function useActivityFeed() {
  const publicClient = usePublicClient({ chainId: ritualTestnet.id });
  const { data: blockNumber } = useBlockNumber({ chainId: ritualTestnet.id });
  const { entries: localTxs } = useTxHistory();
  const [chainRows, setChainRows] = useState<ActivityRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const disk = readChainCache(ritualTestnet.id);
    if (disk.length > 0) setChainRows(disk);
  }, []);

  const fetchLogs = useCallback(async () => {
    if (!publicClient || blockNumber === undefined) return;
    setLoading(true);
    setError(null);
    const latest = blockNumber;
    const addresses = [
      CONTRACTS.ritualGM,
      CONTRACTS.ritualWen,
      CONTRACTS.ritualGuestbook,
      CONTRACTS.simpleFactory,
      CONTRACTS.ritualAIActionLog,
    ].filter(Boolean) as Hex[];

    if (addresses.length === 0) {
      setChainRows([]);
      setLoading(false);
      return;
    }

    try {
      const raw = await getHubLogsChunked(publicClient, {
        address: addresses,
        latest,
        lookback: LOOKBACK_BLOCKS,
        chunk: HUB_GETLOGS_CHUNK_BLOCKS,
      });
      const fresh = decodeRows(raw).sort(sortRows);
      const disk = readChainCache(ritualTestnet.id);
      const merged = mergeChainHistory(disk, fresh);
      writeChainCache(ritualTestnet.id, merged);
      setChainRows(merged);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load chain logs");
      setChainRows((prev) => {
        if (prev.length > 0) return prev;
        const disk = readChainCache(ritualTestnet.id);
        return disk.length > 0 ? disk : [];
      });
    } finally {
      setLoading(false);
    }
  }, [publicClient, blockNumber]);

  useEffect(() => {
    void fetchLogs();
  }, [fetchLogs]);

  const localRows = useMemo<ActivityRow[]>(() => {
    return localTxs.map((e, i) => ({
      id: `local-${e.hash}-${i}`,
      chip: "local",
      title: e.title,
      txHash: e.hash,
      timestampMs: e.ts,
      detail: "Wallet-side history (browser)",
    }));
  }, [localTxs]);

  const merged = useMemo(() => {
    return [...chainRows, ...localRows].sort(sortRows);
  }, [chainRows, localRows]);

  const filterRows = useCallback(
    (chip: ActivityFilterChip) => {
      if (chip === "all") return merged;
      return merged.filter((r) => {
        if (chip === "gm") return r.chip === "gm";
        if (chip === "wen") return r.chip === "wen";
        if (chip === "guestbook") return r.chip === "guestbook";
        if (chip === "deploy") return r.chip === "deploy";
        if (chip === "ai") return r.chip === "ai";
        return true;
      });
    },
    [merged]
  );

  return {
    merged,
    chainRows,
    filterRows,
    loading,
    error,
    refetch: fetchLogs,
    hasAnyContract: Boolean(
      CONTRACTS.ritualGM ||
        CONTRACTS.ritualWen ||
        CONTRACTS.ritualGuestbook ||
        CONTRACTS.simpleFactory ||
        CONTRACTS.ritualAIActionLog
    ),
  };
}
