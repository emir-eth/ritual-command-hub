import { getAddress, type Hex } from "viem";
import type { UserCounts } from "@/lib/activity-stats";
import { ritualTestnet } from "@/lib/chain";

const KEY = (chainId: number) => `ritual-hub:leader-users:v1:${chainId}`;

function parseUsers(raw: string): UserCounts[] {
  try {
    const data = JSON.parse(raw) as unknown;
    if (!Array.isArray(data)) return [];
    const out: UserCounts[] = [];
    for (const x of data) {
      if (!x || typeof x !== "object") continue;
      const o = x as Record<string, unknown>;
      if (typeof o.address !== "string") continue;
      const address = getAddress(o.address) as Hex;
      out.push({
        address,
        gm: typeof o.gm === "number" ? o.gm : 0,
        gn: typeof o.gn === "number" ? o.gn : 0,
        wen: typeof o.wen === "number" ? o.wen : 0,
        gRitual: typeof o.gRitual === "number" ? o.gRitual : 0,
        guestbook: typeof o.guestbook === "number" ? o.guestbook : 0,
        deploy: typeof o.deploy === "number" ? o.deploy : 0,
        ai: typeof o.ai === "number" ? o.ai : 0,
      });
    }
    return out;
  } catch {
    return [];
  }
}

export function loadLeaderboardUsers(chainId: number = ritualTestnet.id): UserCounts[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(KEY(chainId));
    if (!raw) return [];
    return parseUsers(raw);
  } catch {
    return [];
  }
}

export function saveLeaderboardUsers(users: UserCounts[], chainId: number = ritualTestnet.id) {
  if (typeof window === "undefined" || users.length === 0) return;
  try {
    localStorage.setItem(KEY(chainId), JSON.stringify(users));
  } catch {
    /* quota */
  }
}
