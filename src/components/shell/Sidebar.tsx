"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { SidebarRitualLogo } from "./SidebarRitualLogo";

const NAV = [
  { href: "/", label: "Dashboard", hint: "Overview" },
  { href: "/gm", label: "GM / GN", hint: "Morning / night" },
  { href: "/wen", label: "Wen / gRitual", hint: "Wen taps" },
  { href: "/guestbook", label: "Guestbook", hint: "Messages" },
  { href: "/deploy", label: "Deploy", hint: "New contract" },
  { href: "/deployments", label: "Deployments", hint: "Your factory contracts" },
  { href: "/ai", label: "AI Action", hint: "Log a prompt" },
  { href: "/inspector", label: "Inspector", hint: "Peek reads" },
  { href: "/hub-score", label: "Hub Score", hint: "Weighted leaderboard" },
  { href: "/activity", label: "Activity", hint: "Live feed" },
  { href: "/analytics", label: "Analytics", hint: "Stats" },
  { href: "/card", label: "Share Card", hint: "Link preview" },
  { href: "/profile", label: "Profile", hint: "Your txs" },
] as const;

const EXTERNAL = [
  { href: "https://docs.ritualfoundation.org", label: "Docs" },
  { href: "https://faucet.ritualfoundation.org", label: "Faucet" },
  { href: "https://explorer.ritualfoundation.org", label: "Explorer" },
] as const;

function NavRow({
  href,
  label,
  hint,
  active,
  onNavigate,
}: {
  href: string;
  label: string;
  hint: string;
  active: boolean;
  onNavigate: () => void;
}) {
  return (
    <Link
      href={href}
      onClick={onNavigate}
      className={`group flex items-center gap-2 rounded-xl border-l-2 py-2.5 pl-2.5 pr-3 transition duration-200 ${
        active
          ? "border-l-violet-400 bg-gradient-to-r from-violet-500/12 to-transparent text-slate-100 shadow-[inset_0_0_0_1px_rgba(167,139,250,0.15)]"
          : "border-l-transparent text-slate-400 hover:border-l-white/10 hover:bg-white/[0.04] hover:text-slate-200"
      }`}
    >
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="font-sans text-[13px] font-medium tracking-wide">{label}</span>
        <span className="font-mono text-[10px] uppercase tracking-wider text-slate-600 transition group-hover:text-slate-500">
          {hint}
        </span>
      </span>
    </Link>
  );
}

type SidebarProps = {
  mobileOpen: boolean;
  onClose: () => void;
};

export function Sidebar({ mobileOpen, onClose }: SidebarProps) {
  const pathname = usePathname();

  return (
    <aside
      className={`fixed inset-y-0 left-0 z-50 flex w-[min(19rem,90vw)] flex-col border-r border-white/[0.07] bg-[#080810]/95 backdrop-blur-2xl transition-transform duration-300 ease-out md:translate-x-0 ${
        mobileOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
      }`}
      aria-label="Primary navigation"
    >
      <div className="shrink-0 border-b border-white/[0.06] bg-gradient-to-r from-violet-500/[0.12] via-[#0a0c14] to-[#080810] px-4 md:px-5">
        <Link
          href="/"
          onClick={onClose}
          className="flex min-h-0 min-w-0 items-center justify-center outline-none focus-visible:ring-2 focus-visible:ring-violet-400/45 focus-visible:ring-offset-2 focus-visible:ring-offset-[#080810]"
        >
          <SidebarRitualLogo />
        </Link>
      </div>

      <nav className="flex-1 overflow-y-auto overscroll-contain px-3 pb-3 pt-5 md:pt-6">
        <div className="rounded-xl border border-white/[0.05] bg-black/25 p-1.5 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.03)]">
          <p className="mb-1.5 px-2.5 pt-1 font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-600">
            Navigate
          </p>
          <div className="space-y-0.5">
            {NAV.map(({ href, label, hint }) => (
              <NavRow
                key={href}
                href={href}
                label={label}
                hint={hint}
                active={pathname === href}
                onNavigate={onClose}
              />
            ))}
          </div>
        </div>
      </nav>

      <div className="shrink-0 border-t border-white/[0.07] p-3">
        <div className="rounded-xl border border-white/[0.05] bg-black/20 p-1.5">
          <p className="mb-1 px-2.5 pt-0.5 font-mono text-[10px] font-semibold tracking-wide text-slate-600">
            Ritual Official Links
          </p>
          <div className="space-y-0.5">
            {EXTERNAL.map(({ href, label }) => (
              <a
                key={href}
                href={href}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between rounded-lg px-3 py-2 font-sans text-[12px] text-slate-500 transition hover:bg-white/[0.04] hover:text-slate-300"
              >
                {label}
                <span className="font-mono text-[10px] text-slate-600" aria-hidden>
                  ↗
                </span>
              </a>
            ))}
          </div>
        </div>
      </div>
    </aside>
  );
}
