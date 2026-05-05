"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { AppFooter } from "./AppFooter";
import { RitualPreloader } from "./RitualPreloader";
import { SafetyNoticeDialog } from "./SafetyNoticeDialog";
import { Sidebar } from "./Sidebar";
import { TopBar } from "./TopBar";

export function AppShell({ children }: { children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [safetyOpen, setSafetyOpen] = useState(false);
  const pathname = usePathname();
  const connectAfterSafetyRef = useRef<(() => void) | null>(null);

  /** Safety notice only on Connect Wallet; shown every time until dismissed for that attempt. */
  const gateConnectWallet = useCallback((proceed: () => void) => {
    connectAfterSafetyRef.current = proceed;
    setSafetyOpen(true);
  }, []);

  const dismissSafetyNotice = useCallback(() => {
    setSafetyOpen(false);
    const run = connectAfterSafetyRef.current;
    connectAfterSafetyRef.current = null;
    if (run) {
      queueMicrotask(() => {
        run();
      });
    }
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  return (
    <div className="relative flex min-h-screen text-slate-200">
      <RitualPreloader />
      <SafetyNoticeDialog open={safetyOpen} onDismiss={dismissSafetyNotice} />
      <button
        type="button"
        aria-label="Close menu"
        className={`fixed inset-0 z-40 bg-black/55 backdrop-blur-[2px] transition-opacity duration-300 md:hidden ${
          mobileOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
        onClick={() => setMobileOpen(false)}
      />

      <Sidebar mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />

      <div className="flex min-h-screen min-w-0 flex-1 flex-col md:pl-[19rem]">
        <TopBar onOpenSidebar={() => setMobileOpen(true)} gateConnectWallet={gateConnectWallet} />
        <div className="flex min-h-0 flex-1 flex-col overflow-x-hidden">
          <div className="flex-1 overflow-y-auto p-3 sm:p-4 md:p-6">{children}</div>
          <AppFooter />
        </div>
      </div>
    </div>
  );
}
