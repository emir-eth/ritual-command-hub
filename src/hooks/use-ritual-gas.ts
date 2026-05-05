"use client";

import { useAccount, useBalance } from "wagmi";
import { ritualTestnet } from "@/lib/chain";

/** Ritual (1979) native balance; gates write buttons when balance is unknown or zero. */
export function useRitualGas() {
  const { address, isConnected, chainId } = useAccount();
  const onRitual = chainId === ritualTestnet.id;

  const { data, isFetched, isFetching } = useBalance({
    address,
    chainId: ritualTestnet.id,
    query: { enabled: Boolean(isConnected && address) },
  });

  const hasRitualGas =
    isConnected && onRitual && isFetched && data !== undefined && data.value > 0n;

  const balancePendingOnRitual = isConnected && onRitual && (!isFetched || isFetching);

  const canSubmitRitualTx = isConnected && onRitual && isFetched && data !== undefined && data.value > 0n;

  return {
    onRitual,
    hasRitualGas,
    canSubmitRitualTx,
    balancePendingOnRitual,
    ritualBalance: data,
  };
}
