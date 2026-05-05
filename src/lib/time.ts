/**
 * On-chain `uint256` times are usually Unix **seconds** (`block.timestamp`).
 * Some deployments store **milliseconds**; multiplying those by 1000 yields absurd years (~58k).
 * Values ≥ 1e12 are treated as ms; smaller values as seconds → ms.
 */
export function evmTimestampToMs(ts: bigint): number {
  const n = BigInt(ts);
  if (n <= 0n) return Number.NaN;
  if (n >= 1_000_000_000_000n) return Number(n);
  return Number(n) * 1000;
}

export function formatEvmTimestampIso(ts: bigint): string {
  const ms = evmTimestampToMs(ts);
  if (!Number.isFinite(ms)) return "—";
  const d = new Date(ms);
  return Number.isNaN(d.getTime()) ? "—" : d.toISOString();
}

export function formatDistanceToNow(timestampMs: number): string {
  if (!Number.isFinite(timestampMs)) return "—";
  const diff = Math.max(0, Date.now() - timestampMs);
  const seconds = Math.floor(diff / 1000);
  if (seconds < 60) return `${seconds}s ago`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 48) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  return new Date(timestampMs).toLocaleDateString();
}
