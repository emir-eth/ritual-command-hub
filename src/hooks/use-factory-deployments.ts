"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useAccount, useBlockNumber, usePublicClient } from "wagmi";
import { decodeEventLog, getAddress, type Hex, type Log } from "viem";
import { simpleFactoryAbi } from "@/lib/abis";
import { CONTRACTS, hasFactory } from "@/lib/contracts";
import { HUB_GETLOGS_CHUNK_BLOCKS, HUB_GETLOGS_LOOKBACK_BLOCKS, ritualTestnet } from "@/lib/chain";
import { getHubLogsChunked } from "@/lib/hub-getlogs";

const LOOKBACK_BLOCKS = HUB_GETLOGS_LOOKBACK_BLOCKS;

export type FactoryDeploymentRow = {
  id: string;
  instance: Hex;
  label: string;
  txHash: Hex;
  blockNumber: bigint;
  logIndex: number;
};

function sortDesc(a: FactoryDeploymentRow, b: FactoryDeploymentRow) {
  if (a.blockNumber !== b.blockNumber) return a.blockNumber > b.blockNumber ? -1 : 1;
  return b.logIndex - a.logIndex;
}

function logToDeploymentRow(log: Log, deployerLower: string): FactoryDeploymentRow | null {
  if (!log.transactionHash || log.blockNumber == null || log.logIndex === undefined) return null;
  try {
    const decoded = decodeEventLog({
      abi: simpleFactoryAbi,
      data: log.data,
      topics: log.topics,
    });
    if (decoded.eventName !== "ContractDeployed" || !decoded.args) return null;
    const args = decoded.args as { deployer: string; instance: string; label: string };
    if (getAddress(args.deployer).toLowerCase() !== deployerLower) return null;
    return {
      id: `${log.transactionHash}-${log.logIndex}`,
      instance: getAddress(args.instance) as Hex,
      label: args.label ?? "",
      txHash: log.transactionHash as Hex,
      blockNumber: log.blockNumber,
      logIndex: Number(log.logIndex),
    };
  } catch {
    return null;
  }
}

export function useFactoryDeployments() {
  const { address, isConnected, chainId } = useAccount();
  const publicClient = usePublicClient({ chainId: ritualTestnet.id });
  const { data: blockNumber } = useBlockNumber({ chainId: ritualTestnet.id });
  const [rows, setRows] = useState<FactoryDeploymentRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const factory = CONTRACTS.simpleFactory;
  const onRitual = chainId === ritualTestnet.id;
  const deployer =
    address && isConnected && onRitual ? (getAddress(address) as `0x${string}`) : undefined;

  const fetchDeployments = useCallback(async () => {
    if (!publicClient || blockNumber === undefined || !factory || !deployer) {
      setRows([]);
      setError(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    const latest = blockNumber;
    try {
      const logs = await getHubLogsChunked(publicClient, {
        address: factory,
        latest,
        lookback: LOOKBACK_BLOCKS,
        chunk: HUB_GETLOGS_CHUNK_BLOCKS,
      });
      const deployerLower = deployer.toLowerCase();
      const next: FactoryDeploymentRow[] = [];
      for (const log of logs) {
        const row = logToDeploymentRow(log, deployerLower);
        if (row) next.push(row);
      }
      setRows(next.sort(sortDesc));
    } catch (e) {
      setRows([]);
      setError(e instanceof Error ? e.message : "Could not load deployments");
    } finally {
      setLoading(false);
    }
  }, [publicClient, blockNumber, factory, deployer]);

  useEffect(() => {
    void fetchDeployments();
  }, [fetchDeployments]);

  const ready = useMemo(
    () => Boolean(hasFactory() && factory && deployer && publicClient && blockNumber !== undefined),
    [factory, deployer, publicClient, blockNumber]
  );

  return {
    rows,
    loading,
    error,
    refetch: fetchDeployments,
    hasFactory: hasFactory(),
    deployer,
    ready,
    isConnected,
  };
}
