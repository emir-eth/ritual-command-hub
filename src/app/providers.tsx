"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { WagmiProvider } from "wagmi";
import { useEffect, useState } from "react";
import { useAccount } from "wagmi";
import { TxHistoryProvider, useTxHistory } from "@/context/tx-history";
import { ToastProvider } from "@/context/toast-context";
import { wagmiConfig } from "@/lib/wagmi";

function WalletTxSync() {
  const { address } = useAccount();
  const { setWallet } = useTxHistory();

  useEffect(() => {
    setWallet(address);
  }, [address, setWallet]);

  return null;
}

function InnerProviders({ children }: { children: React.ReactNode }) {
  return (
    <>
      <WalletTxSync />
      {children}
    </>
  );
}

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 12_000,
            gcTime: 10 * 60 * 1000,
            refetchOnWindowFocus: false,
            retry: 1,
          },
        },
      }),
  );

  return (
    <WagmiProvider config={wagmiConfig}>
      <QueryClientProvider client={queryClient}>
        <TxHistoryProvider>
          <ToastProvider>
            <InnerProviders>{children}</InnerProviders>
          </ToastProvider>
        </TxHistoryProvider>
      </QueryClientProvider>
    </WagmiProvider>
  );
}
