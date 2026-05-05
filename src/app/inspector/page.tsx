"use client";

import Link from "next/link";
import { useAccount, useReadContract } from "wagmi";
import { getAddress, isAddress, zeroAddress } from "viem";
import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CONTRACTS } from "@/lib/contracts";
import {
  ritualGMAbi,
  ritualGuestbookAbi,
  ritualWenAbi,
  ritualAIActionLogAbi,
  simpleOwnedAbi,
} from "@/lib/abis";
import { addressUrl, ritualTestnet } from "@/lib/chain";
import { formatEvmTimestampIso } from "@/lib/time";
import { PageShell } from "@/components/shell/PageShell";
import { Button, Card } from "@/components/ui";

const CODE = "rounded-md bg-white/[0.07] px-1.5 py-0.5 font-mono text-[13px] text-slate-200";

const KINDS = [
  { value: "gm", label: "GM Contract" },
  { value: "wen", label: "Wen / gRitual Contract" },
  { value: "guestbook", label: "Guestbook" },
  { value: "factory", label: "Factory" },
  { value: "ai", label: "AI Action Log" },
  { value: "simple", label: "Deployed instance (SimpleOwned)" },
] as const;

type Kind = (typeof KINDS)[number]["value"];

function isValidKind(s: string | null): s is Kind {
  return Boolean(s && KINDS.some((k) => k.value === s));
}

function CopyBtn({ text }: { text: string }) {
  const [ok, setOk] = useState(false);
  return (
    <Button
      type="button"
      variant="ghost"
      className="!px-2 !py-1 text-[10px]"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setOk(true);
          setTimeout(() => setOk(false), 1500);
        } catch {
          /* ignore */
        }
      }}
    >
      {ok ? "Copied" : "Copy"}
    </Button>
  );
}

function InspectorPageInner() {
  const searchParams = useSearchParams();
  const { address: connected } = useAccount();
  const [raw, setRaw] = useState("");
  const [kind, setKind] = useState<Kind>("gm");
  const [wallet, setWallet] = useState("");

  useEffect(() => {
    const qAddress = searchParams.get("address");
    const qKind = searchParams.get("kind");
    if (qAddress) {
      const t = qAddress.trim();
      if (isAddress(t) && t.toLowerCase() !== zeroAddress) {
        try {
          setRaw(getAddress(t as `0x${string}`));
        } catch {
          setRaw(t);
        }
      }
    }
    if (isValidKind(qKind)) {
      setKind(qKind);
    }
  }, [searchParams]);

  const addr = useMemo(() => {
    const t = raw.trim();
    if (!t || !isAddress(t)) return undefined;
    if (t.toLowerCase() === zeroAddress) return undefined;
    return t as `0x${string}`;
  }, [raw]);

  const gmWallet = useMemo(() => {
    const w = wallet.trim();
    if (w && isAddress(w) && w.toLowerCase() !== zeroAddress) return w as `0x${string}`;
    if (connected) return connected;
    return undefined;
  }, [wallet, connected]);

  const enabled = Boolean(addr);

  const gmCount = useReadContract({
    address: kind === "gm" ? addr : undefined,
    abi: ritualGMAbi,
    functionName: "gmCount",
    args: gmWallet ? [gmWallet] : undefined,
    query: { enabled: enabled && kind === "gm" && Boolean(gmWallet) },
  });

  const gnCount = useReadContract({
    address: kind === "gm" ? addr : undefined,
    abi: ritualGMAbi,
    functionName: "gnCount",
    args: gmWallet ? [gmWallet] : undefined,
    query: { enabled: enabled && kind === "gm" && Boolean(gmWallet) },
  });

  const wenUserCount = useReadContract({
    address: kind === "wen" ? addr : undefined,
    abi: ritualWenAbi,
    functionName: "wenCount",
    args: gmWallet ? [gmWallet] : undefined,
    query: { enabled: enabled && kind === "wen" && Boolean(gmWallet) },
  });

  const gRitualUserCount = useReadContract({
    address: kind === "wen" ? addr : undefined,
    abi: ritualWenAbi,
    functionName: "gRitualCount",
    args: gmWallet ? [gmWallet] : undefined,
    query: { enabled: enabled && kind === "wen" && Boolean(gmWallet) },
  });

  const totalWen = useReadContract({
    address: kind === "wen" ? addr : undefined,
    abi: ritualWenAbi,
    functionName: "totalWen",
    query: { enabled: enabled && kind === "wen" },
  });

  const totalGRitual = useReadContract({
    address: kind === "wen" ? addr : undefined,
    abi: ritualWenAbi,
    functionName: "totalGRitual",
    query: { enabled: enabled && kind === "wen" },
  });

  const messageCount = useReadContract({
    address: kind === "guestbook" ? addr : undefined,
    abi: ritualGuestbookAbi,
    functionName: "messageCount",
    query: { enabled: enabled && kind === "guestbook" },
  });

  const recentMessages = useReadContract({
    address: kind === "guestbook" ? addr : undefined,
    abi: ritualGuestbookAbi,
    functionName: "getMessagesSlice",
    args: [0n, 5n],
    query: { enabled: enabled && kind === "guestbook" },
  });

  const actionCount = useReadContract({
    address: kind === "ai" ? addr : undefined,
    abi: ritualAIActionLogAbi,
    functionName: "actionCount",
    query: { enabled: enabled && kind === "ai" },
  });

  const aiSlice = useReadContract({
    address: kind === "ai" ? addr : undefined,
    abi: ritualAIActionLogAbi,
    functionName: "getActionsSlice",
    args:
      actionCount.data !== undefined
        ? [(actionCount.data as bigint) > 5n ? (actionCount.data as bigint) - 5n : 0n, 5n]
        : undefined,
    query: { enabled: enabled && kind === "ai" && actionCount.data !== undefined },
  });

  const owner = useReadContract({
    address: kind === "simple" ? addr : undefined,
    abi: simpleOwnedAbi,
    functionName: "owner",
    query: { enabled: enabled && kind === "simple" },
  });

  const label = useReadContract({
    address: kind === "simple" ? addr : undefined,
    abi: simpleOwnedAbi,
    functionName: "label",
    query: { enabled: enabled && kind === "simple" },
  });

  const invalid = raw.trim().length > 0 && !addr;

  const quickHubs = [
    { label: "RitualGM", kind: "gm" as const, address: CONTRACTS.ritualGM },
    { label: "RitualWen", kind: "wen" as const, address: CONTRACTS.ritualWen },
    { label: "Guestbook", kind: "guestbook" as const, address: CONTRACTS.ritualGuestbook },
    { label: "Factory", kind: "factory" as const, address: CONTRACTS.simpleFactory },
    { label: "AI log", kind: "ai" as const, address: CONTRACTS.ritualAIActionLog },
  ] as const;

  function applyQuickHub(address: `0x${string}`, nextKind: Kind) {
    try {
      setRaw(getAddress(address));
    } catch {
      setRaw(address);
    }
    setKind(nextKind);
  }

  return (
    <PageShell
      eyebrow="Reads"
      title="Contract inspector"
      description="Paste a contract, pick what kind it is, read the getters. No writes. For the scrolling what-just-happened feed, that is Activity — different job."
    >
      <Card className="!p-4 border-violet-500/12 bg-gradient-to-br from-violet-950/20 to-transparent">
        <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-violet-300/85">
          Activity vs Inspector
        </p>
        <p className="mt-2 text-[13px] leading-relaxed text-slate-400">
          <strong className="text-slate-200">Activity</strong> — the noisy timeline: on-chain events from the contracts this site tracks, plus txs
          you ran while connected here. Good when I want <em className="text-slate-300">timestamps and links</em>.
        </p>
        <p className="mt-2 text-[13px] leading-relaxed text-slate-400">
          <strong className="text-slate-200">Inspector</strong> — calmer: one address, one contract type, read-only reads. I use it after I deploy or
          when I am curious about someone else’s deployed contract. Still no writes.
        </p>
        <ol className="mt-3 list-decimal space-y-1 pl-5 text-[13px] leading-relaxed text-slate-400">
          <li>Paste an address (or smash a Quick load chip).</li>
          <li>
            Match <strong className="text-slate-200">Type</strong> to the contract or the reads go nowhere.
          </li>
          <li>GM / Wen: wallet field (or stay connected) drives the per-address counters.</li>
        </ol>
        <Link
          href="/activity"
          className="mt-3 inline-flex font-mono text-[11px] text-violet-400/90 hover:text-violet-300"
        >
          Activity feed →
        </Link>
      </Card>

      <Card className="!mt-4 !p-4">
        <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500">Quick load</p>
        <p className="mt-1 text-[12px] text-slate-500">
          Fills the address and type from the hub list I ship with this app (same as the reference block at the bottom). Greyed out if that slot is
          empty.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {quickHubs.map(({ label, kind: k, address }) => (
            <Button
              key={label}
              type="button"
              variant="secondary"
              className="!px-3 !py-2 font-mono text-[11px]"
              disabled={!address}
              onClick={() => address && applyQuickHub(address, k)}
            >
              {label}
            </Button>
          ))}
        </div>
      </Card>

      <Card className="!mt-4 !p-5">
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500">
              Contract address
            </label>
            <input
              className="mt-2 w-full rounded-xl border border-white/[0.08] bg-black/40 px-3 py-2.5 font-mono text-[13px] text-slate-200 outline-none focus-visible:ring-2 focus-visible:ring-violet-400/40"
              placeholder="0x…"
              value={raw}
              onChange={(e) => setRaw(e.target.value)}
              spellCheck={false}
            />
            {invalid && <p className="mt-1 text-[12px] text-rose-300/90">Invalid address.</p>}
          </div>
          <div>
            <label className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500">Type</label>
            <select
              className="mt-2 w-full rounded-xl border border-white/[0.08] bg-black/40 px-3 py-2.5 font-sans text-[13px] text-slate-200 outline-none focus-visible:ring-2 focus-visible:ring-violet-400/40"
              value={kind}
              onChange={(e) => setKind(e.target.value as Kind)}
            >
              {KINDS.map((k) => (
                <option key={k.value} value={k.value}>
                  {k.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {(kind === "gm" || kind === "wen") && (
          <div className="mt-4">
            <label className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500">
              Wallet for per-user counts (defaults to connected)
            </label>
            <input
              className="mt-2 w-full rounded-xl border border-white/[0.08] bg-black/40 px-3 py-2.5 font-mono text-[13px] text-slate-200 outline-none focus-visible:ring-2 focus-visible:ring-violet-400/40"
              placeholder={connected ?? "0x…"}
              value={wallet}
              onChange={(e) => setWallet(e.target.value)}
              spellCheck={false}
            />
          </div>
        )}

        {addr && (
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <a
              href={addressUrl(addr)}
              target="_blank"
              rel="noreferrer"
              className="font-mono text-[11px] text-violet-400/90 hover:text-violet-300"
            >
              Explorer ↗
            </a>
            <CopyBtn text={addr} />
          </div>
        )}
      </Card>

      {!addr && (
        <Card className="!p-4">
          <p className="text-[13px] text-slate-500">Enter a valid contract address to load inspector cards.</p>
        </Card>
      )}

      {addr && kind === "gm" && (
        <Card className="!p-4">
          <p className="font-mono text-[10px] uppercase tracking-wider text-slate-500">RitualGM</p>
          {!gmWallet ? (
            <p className="mt-2 text-[13px] text-slate-500">Connect a wallet or paste a wallet address for counts.</p>
          ) : (
            <dl className="mt-3 grid gap-2 font-mono text-[12px] sm:grid-cols-2">
              <div className="rounded-lg border border-white/[0.06] bg-black/30 px-3 py-2">
                <dt className="text-slate-500">gmCount</dt>
                <dd className="mt-1 text-slate-100">{gmCount.data?.toString() ?? (gmCount.isLoading ? "…" : "—")}</dd>
              </div>
              <div className="rounded-lg border border-white/[0.06] bg-black/30 px-3 py-2">
                <dt className="text-slate-500">gnCount</dt>
                <dd className="mt-1 text-slate-100">{gnCount.data?.toString() ?? (gnCount.isLoading ? "…" : "—")}</dd>
              </div>
            </dl>
          )}
        </Card>
      )}

      {addr && kind === "wen" && (
        <Card className="!p-4">
          <p className="font-mono text-[10px] uppercase tracking-wider text-slate-500">RitualWen</p>
          {!gmWallet ? (
            <p className="mt-2 text-[13px] text-slate-500">Connect a wallet or paste a wallet address for counts.</p>
          ) : (
            <dl className="mt-3 grid gap-2 font-mono text-[12px] sm:grid-cols-2">
              <div className="rounded-lg border border-white/[0.06] bg-black/30 px-3 py-2">
                <dt className="text-slate-500">wenCount</dt>
                <dd className="mt-1 text-slate-100">
                  {wenUserCount.data?.toString() ?? (wenUserCount.isLoading ? "…" : "—")}
                </dd>
              </div>
              <div className="rounded-lg border border-white/[0.06] bg-black/30 px-3 py-2">
                <dt className="text-slate-500">gRitualCount</dt>
                <dd className="mt-1 text-slate-100">
                  {gRitualUserCount.data?.toString() ?? (gRitualUserCount.isLoading ? "…" : "—")}
                </dd>
              </div>
              <div className="rounded-lg border border-white/[0.06] bg-black/30 px-3 py-2 sm:col-span-2">
                <dt className="text-slate-500">totalWen · totalGRitual</dt>
                <dd className="mt-1 text-slate-100">
                  {totalWen.data?.toString() ?? (totalWen.isLoading ? "…" : "—")} ·{" "}
                  {totalGRitual.data?.toString() ?? (totalGRitual.isLoading ? "…" : "—")}
                </dd>
              </div>
            </dl>
          )}
        </Card>
      )}

      {addr && kind === "guestbook" && (
        <Card className="!p-4">
          <p className="font-mono text-[10px] uppercase tracking-wider text-slate-500">RitualGuestbook</p>
          <p className="mt-2 text-[13px] text-slate-400">
            messageCount:{" "}
            <span className="font-mono text-slate-200">
              {messageCount.data?.toString() ?? (messageCount.isLoading ? "…" : "—")}
            </span>
          </p>
          <div className="mt-3 space-y-2">
            {recentMessages.isLoading && <p className="text-[12px] text-slate-500">Loading slice…</p>}
            {recentMessages.data && Array.isArray(recentMessages.data) && (recentMessages.data as unknown[]).length === 0 && (
              <p className="text-[12px] text-slate-600">No messages in contract.</p>
            )}
            {recentMessages.data &&
              Array.isArray(recentMessages.data) &&
              (recentMessages.data as { author: string; text: string; timestamp: bigint }[]).map((m, i) => (
                <div key={i} className="rounded-lg border border-white/[0.06] bg-black/30 px-3 py-2 font-mono text-[11px] text-slate-400">
                  <span className="text-slate-500">{m.author}</span>
                  <span className="mx-2 text-slate-600">·</span>
                  <span className="text-slate-600">{formatEvmTimestampIso(m.timestamp)}</span>
                  <p className="mt-1 text-slate-300">{m.text}</p>
                </div>
              ))}
          </div>
        </Card>
      )}

      {addr && kind === "factory" && (
        <Card className="!p-4">
          <p className="font-mono text-[10px] uppercase tracking-wider text-slate-500">SimpleTemplateFactory</p>
          <p className="mt-2 text-[13px] leading-relaxed text-slate-400">
            This factory only deploys labeled instances — it does not keep an on-chain list of everything it ever minted. Use{" "}
            <strong className="text-slate-200">Activity</strong> for deploy events. To read a deployed contract’s label and owner, paste its address
            above and set Type to <strong className="text-slate-200">Deployed instance (SimpleOwned)</strong> — same instances you mint from{" "}
            <strong className="text-slate-200">Deploy</strong>.
          </p>
        </Card>
      )}

      {addr && kind === "ai" && (
        <Card className="!p-4">
          <p className="font-mono text-[10px] uppercase tracking-wider text-slate-500">RitualAIActionLog</p>
          <p className="mt-2 text-[13px] text-slate-400">
            actionCount:{" "}
            <span className="font-mono text-slate-200">{actionCount.data?.toString() ?? (actionCount.isLoading ? "…" : "—")}</span>
          </p>
          <div className="mt-3 space-y-2">
            {aiSlice.data &&
              Array.isArray(aiSlice.data) &&
              (
                aiSlice.data as {
                  user: string;
                  actionType: string;
                  prompt: string;
                  result: string;
                  timestamp: bigint;
                }[]
              ).map((a, i) => (
                <div key={i} className="rounded-lg border border-white/[0.06] bg-black/30 px-3 py-2 text-[11px] text-slate-400">
                  <span className="font-mono text-violet-300/90">{a.actionType}</span>
                  <span className="mx-2 text-slate-600">{a.user}</span>
                  <span className="text-slate-600">{formatEvmTimestampIso(a.timestamp)}</span>
                  <p className="mt-1 line-clamp-2 text-slate-500">{a.prompt}</p>
                </div>
              ))}
          </div>
        </Card>
      )}

      {addr && kind === "simple" && (
        <Card className="!p-4">
          <p className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
            Deployed instance <span className="text-slate-600">·</span> SimpleOwned
          </p>
          <dl className="mt-3 space-y-2 font-mono text-[12px]">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-white/[0.06] bg-black/30 px-3 py-2">
              <dt className="text-slate-500">owner</dt>
              <dd className="flex items-center gap-2 text-slate-200">
                {(owner.data as string) ?? (owner.isLoading ? "…" : "—")}
                {owner.data && <CopyBtn text={owner.data as string} />}
              </dd>
            </div>
            <div className="rounded-lg border border-white/[0.06] bg-black/30 px-3 py-2">
              <dt className="text-slate-500">label</dt>
              <dd className="mt-1 text-slate-200">{(label.data as string) ?? (label.isLoading ? "…" : "—")}</dd>
            </div>
          </dl>
          <p className="mt-3 text-[12px] text-slate-600">
            Ping emits <code className={CODE}>Ping(address,string)</code> — read events from explorer or Activity feed; no extra view getters on
            contract.
          </p>
        </Card>
      )}

      <Card className="!p-4 border-white/[0.05]">
        <p className="font-mono text-[10px] uppercase tracking-wider text-slate-600">Bound addresses (reference)</p>
        <ul className="mt-2 space-y-1 font-mono text-[10px] text-slate-600">
          <li>GM: {CONTRACTS.ritualGM ?? "—"}</li>
          <li>Wen: {CONTRACTS.ritualWen ?? "—"}</li>
          <li>Guestbook: {CONTRACTS.ritualGuestbook ?? "—"}</li>
          <li>Factory: {CONTRACTS.simpleFactory ?? "—"}</li>
          <li>AI log: {CONTRACTS.ritualAIActionLog ?? "—"}</li>
          <li>Chain: {ritualTestnet.id}</li>
        </ul>
      </Card>
    </PageShell>
  );
}

export default function InspectorPage() {
  return (
    <Suspense
      fallback={
        <PageShell eyebrow="Reads" title="Contract inspector" description="Loading…">
          <Card className="!p-4">
            <p className="text-[13px] text-slate-500">Loading inspector…</p>
          </Card>
        </PageShell>
      }
    >
      <InspectorPageInner />
    </Suspense>
  );
}
