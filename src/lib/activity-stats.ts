import { getAddress, type Hex } from "viem";
import type { ActivityRow } from "@/hooks/use-activity-feed";

export type GlobalCounts = {
  gm: number;
  gn: number;
  wen: number;
  gRitual: number;
  guestbook: number;
  deploy: number;
  ai: number;
};

export type UserCounts = {
  address: Hex;
  gm: number;
  gn: number;
  wen: number;
  gRitual: number;
  guestbook: number;
  deploy: number;
  ai: number;
};

export function totalEvents(u: Omit<UserCounts, "address">): number {
  return u.gm + u.gn + u.wen + u.gRitual + u.guestbook + u.deploy + u.ai;
}

/** Weighted hub score from the activity window (GM+GN+Wen, boosted gRitual/guestbook/AI/deploy). */
export function hubScore(u: Omit<UserCounts, "address">): number {
  return (
    u.gm +
    u.gn +
    u.wen +
    2 * u.gRitual +
    2 * u.guestbook +
    3 * u.ai +
    5 * u.deploy
  );
}

export function aggregateFromChainRows(chainRows: ActivityRow[]): {
  globals: GlobalCounts;
  users: UserCounts[];
  recent: ActivityRow[];
} {
  const globals: GlobalCounts = {
    gm: 0,
    gn: 0,
    wen: 0,
    gRitual: 0,
    guestbook: 0,
    deploy: 0,
    ai: 0,
  };
  const mut = new Map<
    Hex,
    { gm: number; gn: number; wen: number; gRitual: number; guestbook: number; deploy: number; ai: number }
  >();

  for (const r of chainRows) {
    if (r.chip === "local" || !r.actor || !r.eventKind) continue;
    const addr = r.actor;
    if (!mut.has(addr)) {
      mut.set(addr, { gm: 0, gn: 0, wen: 0, gRitual: 0, guestbook: 0, deploy: 0, ai: 0 });
    }
    const c = mut.get(addr)!;
    switch (r.eventKind) {
      case "gm_sent":
        globals.gm++;
        c.gm++;
        break;
      case "gn_sent":
        globals.gn++;
        c.gn++;
        break;
      case "wen_sent":
        globals.wen++;
        c.wen++;
        break;
      case "gritual_sent":
        globals.gRitual++;
        c.gRitual++;
        break;
      case "guestbook":
        globals.guestbook++;
        c.guestbook++;
        break;
      case "deploy":
        globals.deploy++;
        c.deploy++;
        break;
      case "ai":
        globals.ai++;
        c.ai++;
        break;
      default:
        break;
    }
  }

  const users: UserCounts[] = Array.from(mut.entries()).map(([address, v]) => ({
    address,
    ...v,
  }));

  const chainOnly = chainRows.filter((r) => r.chip !== "local");
  const recent = chainOnly.slice(0, 10);

  return { globals, users, recent };
}

export function topUsersByActivity(users: UserCounts[], n = 5): UserCounts[] {
  return [...users].sort((a, b) => totalEvents(b) - totalEvents(a)).slice(0, n);
}

export function topUsersByScore(users: UserCounts[], n = 5): UserCounts[] {
  return [...users].sort((a, b) => hubScore(b) - hubScore(a)).slice(0, n);
}

export function getUserCounts(users: UserCounts[], address: Hex | undefined): UserCounts | null {
  if (!address) return null;
  const want = getAddress(address);
  return users.find((u) => u.address === want) ?? null;
}
