"use client";

import { useQuery, type UseQueryResult } from "@tanstack/react-query";
import { useAccount, usePublicClient } from "wagmi";
import type { Abi, Address } from "viem";
import { ritualTestnet } from "@/lib/chain";

export type ContractGasEstimateData = {
  gasLimit: bigint;
  feeWei: bigint;
};

function stableArgsKey(args: readonly unknown[] | undefined): string {
  if (args === undefined) return "__none__";
  return JSON.stringify(args);
}

type Options = {
  chainId?: number;
  contractAddress?: Address;
  abi: Abi;
  functionName: string;
  args?: readonly unknown[];
  enabled?: boolean;
};

export function useContractGasEstimate({
  chainId = ritualTestnet.id,
  contractAddress,
  abi,
  functionName,
  args,
  enabled = true,
}: Options): UseQueryResult<ContractGasEstimateData, Error> {
  const publicClient = usePublicClient({ chainId });
  const { address: account } = useAccount();

  const canRun = Boolean(enabled && publicClient && account && contractAddress);

  return useQuery({
    queryKey: ["contractGasEstimate", chainId, account, contractAddress, functionName, stableArgsKey(args)],
    enabled: canRun,
    staleTime: 15_000,
    refetchOnWindowFocus: false,
    retry: 1,
    queryFn: async (): Promise<ContractGasEstimateData> => {
      if (!publicClient || !account || !contractAddress) {
        throw new Error("Missing RPC client, wallet, or contract.");
      }
      const base = {
        address: contractAddress,
        abi,
        functionName,
        account,
        chain: ritualTestnet,
      } as const;

      const gasLimit = await publicClient.estimateContractGas(
        args === undefined ? { ...base } : { ...base, args },
      );

      let maxFeePerGas: bigint;
      try {
        const fees = await publicClient.estimateFeesPerGas({ chain: ritualTestnet });
        maxFeePerGas = fees.maxFeePerGas ?? (await publicClient.getGasPrice());
      } catch {
        maxFeePerGas = await publicClient.getGasPrice();
      }

      return { gasLimit, feeWei: gasLimit * maxFeePerGas };
    },
  });
}
