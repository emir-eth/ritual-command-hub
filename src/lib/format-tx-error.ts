import { BaseError } from "viem";

export function formatTxError(err: unknown): string {
  if (typeof err !== "object" || err === null) return "Transaction failed.";

  const o = err as Record<string, unknown>;
  const code = o.code as string | number | undefined;
  if (code === 4001 || code === "ACTION_REJECTED") {
    return "Transaction was rejected in the wallet.";
  }

  const name = typeof o.name === "string" ? o.name : "";
  if (name.includes("UserRejected") || name === "UserRejectedRequestError") {
    return "Transaction was rejected in the wallet.";
  }

  if (err instanceof BaseError) {
    if (err.shortMessage) return err.shortMessage;
    if (err.details) return err.details;
    return err.message || "Transaction failed.";
  }

  if (err instanceof Error) {
    const msg = err.message || "";
    if (/user rejected|denied transaction|rejected the request/i.test(msg)) {
      return "Transaction was rejected in the wallet.";
    }
    return msg || "Transaction failed.";
  }

  return "Transaction failed.";
}
