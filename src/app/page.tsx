import { ActivityFeedCard } from "@/components/dashboard/ActivityFeedCard";
import { AiActionStatsCard } from "@/components/dashboard/AiActionStatsCard";
import { GmStatsCard } from "@/components/dashboard/GmStatsCard";
import { InspectorQuickCard } from "@/components/dashboard/InspectorQuickCard";
import { QuickActionsCard } from "@/components/dashboard/QuickActionsCard";
import { SystemStatusCard } from "@/components/dashboard/SystemStatusCard";
import { WalletStatusCard } from "@/components/dashboard/WalletStatusCard";
import { WenStatsCard } from "@/components/dashboard/WenStatsCard";

export default function HomePage() {
  return (
    <div className="mx-auto max-w-[120rem] space-y-6 pb-10">
      <header className="rounded-2xl border border-white/[0.07] bg-[#090914]/50 px-5 py-5 backdrop-blur-sm md:px-6 md:py-6">
        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-violet-300/80">
          Live
        </p>
        <h1 className="mt-2 font-display text-2xl font-semibold tracking-tight text-slate-100 md:text-3xl">
          Ritual Command Hub
        </h1>
        <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-slate-400 md:text-base">
          One screen for how I actually use Ritual testnet: GM/GN, Wen/gRitual, guestbook, quick deploys, AI logs, a live
          feed, and a read-only inspector when I want to eyeball an address.
        </p>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <SystemStatusCard />
        <WalletStatusCard />
        <QuickActionsCard />
        <ActivityFeedCard />
        <GmStatsCard />
        <WenStatsCard />
        <AiActionStatsCard />
        <InspectorQuickCard />
      </div>
    </div>
  );
}
