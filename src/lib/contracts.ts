import { HUB_GETLOGS_LOOKBACK_BLOCKS } from "@/lib/chain";

const zero = "0x0000000000000000000000000000000000000000" as const;

function envRaw(key: string): string | undefined {
  if (typeof window !== "undefined" && window.__RITUAL_PUBLIC_ENV__) {
    const w = window.__RITUAL_PUBLIC_ENV__[key];
    if (typeof w === "string" && w.length > 0) return w;
  }
  const p = process.env[key];
  return typeof p === "string" ? p : undefined;
}

function envAddr(key: string): `0x${string}` | undefined {
  const v = (envRaw(key) ?? "").trim();
  if (!v || !v.startsWith("0x") || v.length !== 42) return undefined;
  if (v.toLowerCase() === zero) return undefined;
  return v as `0x${string}`;
}

export type RitualContracts = {
  ritualGM: `0x${string}` | undefined;
  ritualWen: `0x${string}` | undefined;
  ritualGuestbook: `0x${string}` | undefined;
  simpleFactory: `0x${string}` | undefined;
  ritualAIActionLog: `0x${string}` | undefined;
};

export function getContracts(): RitualContracts {
  return {
    ritualGM: envAddr("NEXT_PUBLIC_RITUAL_GM_ADDRESS"),
    ritualWen: envAddr("NEXT_PUBLIC_RITUAL_WEN_ADDRESS"),
    ritualGuestbook: envAddr("NEXT_PUBLIC_RITUAL_GUESTBOOK_ADDRESS"),
    simpleFactory: envAddr("NEXT_PUBLIC_SIMPLE_FACTORY_ADDRESS"),
    ritualAIActionLog: envAddr("NEXT_PUBLIC_RITUAL_AI_ACTION_LOG_ADDRESS"),
  };
}

// Re-reads env each access; browser uses `window.__RITUAL_PUBLIC_ENV__` from layout when set.
export const CONTRACTS: RitualContracts = new Proxy({} as RitualContracts, {
  get(_, prop: string | symbol) {
    if (typeof prop !== "string") return undefined;
    return (getContracts() as Record<string, unknown>)[prop];
  },
});

export function hasGm(): boolean {
  return Boolean(getContracts().ritualGM);
}

export function hasWen(): boolean {
  return Boolean(getContracts().ritualWen);
}

export function hasGuestbook(): boolean {
  return Boolean(getContracts().ritualGuestbook);
}

export function hasFactory(): boolean {
  return Boolean(getContracts().simpleFactory);
}

export function hasAIActionLog(): boolean {
  return Boolean(getContracts().ritualAIActionLog);
}

function safeHexAddressEnv(value: string | undefined): string {
  const v = (value ?? "").trim();
  if (!v.startsWith("0x") || v.length !== 42) return "";
  if (!/^0x[a-fA-F0-9]{40}$/.test(v)) return "";
  if (v.toLowerCase() === zero) return "";
  return v.toLowerCase();
}

/** Decimal block number only, for inline env script (no arbitrary strings). */
function safeUIntBlockEnv(value: string | undefined): string {
  const v = (value ?? "").trim();
  if (!/^\d{1,24}$/.test(v)) return "";
  return v;
}

/**
 * Lower bound (inclusive) for counting RitualGM GMSent/GNSent logs in the browser.
 * Scanning from genesis to head on a long chain needs thousands of RPC calls and effectively never finishes.
 * - If `NEXT_PUBLIC_RITUAL_GM_FROM_BLOCK` is set (e.g. contract deployment block), counts from there through `latest`.
 * - Otherwise uses the same ~350k lookback as Activity.
 */
export function getRitualGMLogsScanFromBlock(latest: bigint): bigint {
  const raw = envRaw("NEXT_PUBLIC_RITUAL_GM_FROM_BLOCK")?.trim();
  if (raw && /^\d{1,24}$/.test(raw)) {
    try {
      let n = BigInt(raw);
      if (n < 0n) n = 0n;
      if (n > latest) n = latest;
      return n;
    } catch {
      /* fall through */
    }
  }
  if (latest > HUB_GETLOGS_LOOKBACK_BLOCKS) return latest - HUB_GETLOGS_LOOKBACK_BLOCKS;
  return 0n;
}

// JSON payload for the inline script in `layout.tsx` (SSR + client alignment). Only valid 0x addresses — never pass through arbitrary strings.
export function getRitualPublicEnvForScript(): Record<string, string> {
  return {
    NEXT_PUBLIC_RITUAL_GM_ADDRESS: safeHexAddressEnv(process.env.NEXT_PUBLIC_RITUAL_GM_ADDRESS),
    NEXT_PUBLIC_RITUAL_GM_FROM_BLOCK: safeUIntBlockEnv(process.env.NEXT_PUBLIC_RITUAL_GM_FROM_BLOCK),
    NEXT_PUBLIC_RITUAL_WEN_ADDRESS: safeHexAddressEnv(process.env.NEXT_PUBLIC_RITUAL_WEN_ADDRESS),
    NEXT_PUBLIC_RITUAL_GUESTBOOK_ADDRESS: safeHexAddressEnv(process.env.NEXT_PUBLIC_RITUAL_GUESTBOOK_ADDRESS),
    NEXT_PUBLIC_SIMPLE_FACTORY_ADDRESS: safeHexAddressEnv(process.env.NEXT_PUBLIC_SIMPLE_FACTORY_ADDRESS),
    NEXT_PUBLIC_RITUAL_AI_ACTION_LOG_ADDRESS: safeHexAddressEnv(process.env.NEXT_PUBLIC_RITUAL_AI_ACTION_LOG_ADDRESS),
  };
}
