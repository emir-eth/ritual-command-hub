import { defineChain } from "viem";

/**
 * How far behind head `getLogs` scans for Activity / Deployments (~34h at ~350ms blocks).
 * Fetched in chunks (`HUB_GETLOGS_CHUNK_BLOCKS`) to reduce RPC rejections. Lower both if rate-limited.
 */
export const HUB_GETLOGS_LOOKBACK_BLOCKS = 350_000n;

/** Inclusive block span per `getLogs` request when chunking (keep smaller than lookback). */
export const HUB_GETLOGS_CHUNK_BLOCKS = 20_000n;

/** Ritual public RPC caps `eth_getLogs` block range (inclusive block count per request). */
export const HUB_RPC_MAX_GETLOGS_BLOCK_SPAN = 100_000n;

export const ritualTestnet = defineChain({
  id: 1979,
  name: "Ritual Testnet",
  nativeCurrency: {
    decimals: 18,
    name: "RITUAL",
    symbol: "RITUAL",
  },
  rpcUrls: {
    default: { http: ["https://rpc.ritualfoundation.org"] },
  },
  blockExplorers: {
    default: {
      name: "Ritual Explorer",
      url: "https://explorer.ritualfoundation.org",
    },
  },
});

export const EXPLORER_BASE = ritualTestnet.blockExplorers.default.url;

export function txUrl(hash: string) {
  return `${EXPLORER_BASE}/tx/${hash}`;
}

export function addressUrl(addr: string) {
  return `${EXPLORER_BASE}/address/${addr}`;
}
