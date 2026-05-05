import type { Hash, PublicClient } from "viem";

export async function assertTxSuccess(client: PublicClient, hash: Hash): Promise<void> {
  const receipt = await client.waitForTransactionReceipt({ hash });
  if (receipt.status === "reverted") {
    throw new Error("Transaction reverted on-chain.");
  }
}
