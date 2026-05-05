import { PageShell } from "@/components/shell/PageShell";
import { ActivityFeedPanel } from "@/components/activity/ActivityFeedPanel";

export default function ActivityPage() {
  return (
    <PageShell
      eyebrow="Live"
      title="Live activity feed"
      description="This feed merges a long Ritual scan—about 350k blocks, requested in small RPC chunks (roughly a day-plus at Ritual’s pace)—with a browser-side cache of decoded hub events, so the list stays rich across sessions on this device. Wallet-side lines are txs you signed in this app. Explorer holds the full on-chain archive."
    >
      <ActivityFeedPanel />
    </PageShell>
  );
}
