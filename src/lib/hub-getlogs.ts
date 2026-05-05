import { parseAbiItem, type Hex, type Log, type PublicClient } from "viem";
import { HUB_RPC_MAX_GETLOGS_BLOCK_SPAN } from "@/lib/chain";

export const gmSentEvent = parseAbiItem(
  "event GMSent(address indexed user, uint256 newTotal, uint256 timestamp)",
);
export const gnSentEvent = parseAbiItem(
  "event GNSent(address indexed user, uint256 newTotal, uint256 timestamp)",
);

/**
 * Walks backward from `latest` in inclusive block chunks so public RPCs are less likely to reject
 * oversized `getLogs` ranges or huge result sets.
 */
export async function getHubLogsChunked(
  publicClient: PublicClient,
  params: {
    address: Hex | Hex[];
    latest: bigint;
    lookback: bigint;
    chunk: bigint;
  },
): Promise<Log[]> {
  const addrs = Array.isArray(params.address) ? params.address : [params.address];
  if (addrs.length === 0) return [];

  const { latest, lookback, chunk } = params;
  const minBlock = latest > lookback ? latest - lookback + 1n : 0n;
  const out: Log[] = [];
  let chunkEnd = latest;

  while (true) {
    const rawStart = chunkEnd - (chunk - 1n);
    const chunkStart = rawStart < minBlock ? minBlock : rawStart;
    const batch = await publicClient.getLogs({
      address: addrs.length === 1 ? addrs[0]! : addrs,
      fromBlock: chunkStart,
      toBlock: chunkEnd,
    });
    out.push(...batch);
    if (chunkStart === minBlock) break;
    chunkEnd = chunkStart - 1n;
  }

  return out;
}

/**
 * Forward `getLogs` from `fromBlock` to `toBlock` in spans that respect RPC max block range
 * (e.g. Ritual caps `eth_getLogs` at 100k blocks per query).
 */
export async function getEventLogsChunkedRange(
  publicClient: PublicClient,
  params: {
    address: Hex;
    event: typeof gmSentEvent | typeof gnSentEvent;
    fromBlock: bigint;
    toBlock: bigint;
    maxBlockSpan?: bigint;
  },
): Promise<Log[]> {
  const span = params.maxBlockSpan ?? HUB_RPC_MAX_GETLOGS_BLOCK_SPAN;
  const { address, event, fromBlock, toBlock } = params;
  const out: Log[] = [];
  let start = fromBlock;
  while (start <= toBlock) {
    const end = start + span - 1n > toBlock ? toBlock : start + span - 1n;
    const batch = await publicClient.getLogs({
      address,
      event,
      fromBlock: start,
      toBlock: end,
    });
    out.push(...batch);
    start = end + 1n;
  }
  return out;
}
