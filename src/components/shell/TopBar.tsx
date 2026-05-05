"use client";

import { useAccount, useBalance, useConnect, useDisconnect, useSwitchChain } from "wagmi";
import { formatEther } from "viem";
import { ritualTestnet } from "@/lib/chain";
import { Button } from "@/components/ui";

type TopBarProps = {
  onOpenSidebar: () => void;
  /** Parent shows the safety notice every time; calls `proceed` after the user dismisses it. */
  gateConnectWallet: (proceed: () => void) => void;
};

export function TopBar({ onOpenSidebar, gateConnectWallet }: TopBarProps) {
  const { address, isConnected, chainId } = useAccount();
  const { connect, connectors, isPending: connectPending } = useConnect();
  const { disconnect } = useDisconnect();
  const { switchChainAsync, isPending: switchPending } = useSwitchChain();
  const { data: bal, isLoading: balLoading } = useBalance({
    address,
    chainId: ritualTestnet.id,
  });

  const onRitual = chainId === ritualTestnet.id;

  const primary = connectors.find((c) => c.id === "injected") ?? connectors[0];

  return (
    <header className="sticky top-0 z-30 flex min-h-[4.75rem] shrink-0 items-center gap-3 border-b border-white/[0.06] bg-[#05050a]/85 px-3 py-2 backdrop-blur-xl supports-[backdrop-filter]:bg-[#05050a]/70 md:gap-4 md:px-5 md:py-2.5">
      <button
        type="button"
        className="flex h-10 w-10 shrink-0 flex-col items-center justify-center gap-1 rounded-lg border border-white/[0.08] bg-white/[0.03] text-slate-300 transition hover:border-violet-400/25 hover:text-white md:hidden"
        aria-label="Open menu"
        onClick={() => onOpenSidebar()}
      >
        <span className="h-px w-4 bg-current" />
        <span className="h-px w-4 bg-current" />
        <span className="h-px w-4 bg-current" />
      </button>

      <div className="hidden min-w-0 flex-1 md:block">
        <p className="truncate font-mono text-[12px] uppercase leading-snug tracking-[0.16em] text-slate-500 md:text-[13px]">
          Ritual testnet · chain {ritualTestnet.id}
        </p>
      </div>

      <div className="ml-auto flex min-w-0 flex-wrap items-center justify-end gap-2 md:flex-nowrap md:gap-3">
        {!isConnected ? (
          <Button
            variant="primary"
            className="!px-4 !py-2.5 text-sm"
            disabled={!primary || connectPending}
            onClick={() => {
              if (!primary || connectPending) return;
              gateConnectWallet(() => connect({ connector: primary, chainId: ritualTestnet.id }));
            }}
          >
            {connectPending ? "…" : "Connect Wallet"}
          </Button>
        ) : (
          <div className="flex max-w-full flex-wrap items-center gap-2 rounded-2xl border border-white/[0.1] bg-gradient-to-r from-white/[0.06] via-white/[0.02] to-transparent px-2.5 py-2 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)] sm:gap-3 sm:px-3 sm:py-2.5">
            {address && (
              <div className="flex min-w-0 flex-wrap items-center gap-2 sm:gap-2.5">
                <span
                  className={`shrink-0 truncate rounded-lg border px-2.5 py-1 font-mono text-[11px] font-semibold uppercase tracking-wide sm:text-[12px] ${
                    onRitual
                      ? "border-emerald-600/35 bg-emerald-950/40 text-emerald-100/95"
                      : "border-amber-600/35 bg-amber-950/40 text-amber-100/95"
                  }`}
                  title={onRitual ? "Network: Ritual" : "Wrong network"}
                >
                  {onRitual ? "Ritual" : "Off-net"}
                </span>
                <span
                  className="hidden max-w-[11rem] truncate font-mono text-[12px] text-slate-400 sm:inline md:max-w-[14rem] md:text-[13px]"
                  title={address}
                >
                  {address.slice(0, 6)}…{address.slice(-4)}
                </span>
                <span className="font-mono text-[12px] tabular-nums font-medium text-slate-200 md:text-[13px]">
                  {balLoading ? "…" : bal ? `${Number(formatEther(bal.value)).toFixed(4)} RIT` : "—"}
                </span>
              </div>
            )}

            <div className="flex w-full shrink-0 items-center gap-2 border-t border-white/[0.08] pt-2 sm:ml-1 sm:w-auto sm:border-l sm:border-t-0 sm:pl-3 sm:pt-0">
              {!onRitual && (
                <Button
                  variant="secondary"
                  className="!px-3 !py-2 text-sm"
                  disabled={switchPending}
                  onClick={async () => {
                    await switchChainAsync({ chainId: ritualTestnet.id });
                  }}
                >
                  {switchPending ? "…" : "Switch"}
                </Button>
              )}
              <Button
                variant="ghost"
                className="!px-3 !py-2 text-sm text-slate-300 hover:border-white/10 hover:bg-white/[0.06] hover:text-white"
                onClick={() => disconnect()}
              >
                Disconnect
              </Button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
