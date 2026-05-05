const MAX_X = 24;
const MAX_DC = 36;
const MAX_TAG = 100;
/** Raw query param cap before sanitization (DoS / log noise). */
const MAX_PARAM_RAW = 512;

/** Optional on-chain activity snapshot for OG (query string). */
export type ShareCardStats = {
  rs: number;
  gm: number;
  gn: number;
  wen: number;
  gr: number;
  gb: number;
  ai: number;
  dp: number;
};

function parseStatInt(raw: string): number {
  const n = Number.parseInt(String(raw).replace(/\D/g, ""), 10);
  if (!Number.isFinite(n)) return 0;
  return Math.min(99_999, Math.max(0, n));
}

export function sanitizeXHandle(raw: string): string {
  return raw.trim().replace(/^@+/g, "").replace(/[^a-zA-Z0-9_]/g, "").slice(0, MAX_X);
}

export function sanitizeDiscordHandle(raw: string): string {
  return raw.trim().replace(/^@+/g, "").replace(/[^\w.#-]/g, "").slice(0, MAX_DC);
}

export function sanitizeTag(raw: string): string {
  return raw.trim().replace(/\s+/g, " ").slice(0, MAX_TAG);
}

function pick(sp: Record<string, string | string[] | undefined>, key: string): string {
  const v = sp[key];
  if (typeof v === "string") return v.slice(0, MAX_PARAM_RAW);
  if (Array.isArray(v) && typeof v[0] === "string") return v[0].slice(0, MAX_PARAM_RAW);
  return "";
}

function parseStatsFromSearch(sp: Record<string, string | string[] | undefined>): ShareCardStats | null {
  const rs = parseStatInt(pick(sp, "rs"));
  const gm = parseStatInt(pick(sp, "gm"));
  const gn = parseStatInt(pick(sp, "gn"));
  const wen = parseStatInt(pick(sp, "wen"));
  const gr = parseStatInt(pick(sp, "gr"));
  const gb = parseStatInt(pick(sp, "gb"));
  const ai = parseStatInt(pick(sp, "ai"));
  const dp = parseStatInt(pick(sp, "dp"));
  const hasAny =
    pick(sp, "rs") !== "" ||
    pick(sp, "gm") !== "" ||
    pick(sp, "gn") !== "" ||
    pick(sp, "wen") !== "" ||
    pick(sp, "gr") !== "" ||
    pick(sp, "gb") !== "" ||
    pick(sp, "ai") !== "" ||
    pick(sp, "dp") !== "";
  if (!hasAny) return null;
  return { rs, gm, gn, wen, gr, gb, ai, dp };
}

export function parseShareCardSearchParams(
  sp: Record<string, string | string[] | undefined>,
): { x: string; dc: string; tag: string; wallet: string; stats: ShareCardStats | null } {
  const x = sanitizeXHandle(pick(sp, "x"));
  const dc = sanitizeDiscordHandle(pick(sp, "dc"));
  const tag = sanitizeTag(pick(sp, "tag"));
  let wallet = pick(sp, "wa").trim().toLowerCase();
  if (!/^0x[a-f0-9]{40}$/.test(wallet)) wallet = "";
  const stats = parseStatsFromSearch(sp);
  return { x, dc, tag, wallet, stats };
}

export function buildShareCardOgQuery(p: {
  x: string;
  dc: string;
  tag: string;
  wallet: string;
  stats: ShareCardStats | null;
}): string {
  const q = new URLSearchParams();
  if (p.x) q.set("x", p.x);
  if (p.dc) q.set("dc", p.dc);
  if (p.tag) q.set("tag", p.tag);
  if (p.wallet) q.set("wa", p.wallet);
  if (p.stats) {
    const s = p.stats;
    q.set("rs", String(s.rs));
    q.set("gm", String(s.gm));
    q.set("gn", String(s.gn));
    q.set("wen", String(s.wen));
    q.set("gr", String(s.gr));
    q.set("gb", String(s.gb));
    q.set("ai", String(s.ai));
    q.set("dp", String(s.dp));
  }
  const out = q.toString();
  return out ? `?${out}` : "";
}

/** Build stats payload from hub activity counts + precomputed score. */
export function shareCardStatsFromCounts(
  u: { gm: number; gn: number; wen: number; gRitual: number; guestbook: number; deploy: number; ai: number },
  score: number,
): ShareCardStats {
  return {
    rs: score,
    gm: u.gm,
    gn: u.gn,
    wen: u.wen,
    gr: u.gRitual,
    gb: u.guestbook,
    ai: u.ai,
    dp: u.deploy,
  };
}
