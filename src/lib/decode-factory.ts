import { decodeEventLog, type Hex, type Log } from "viem";
import { simpleFactoryAbi } from "./abis";

export function parseContractDeployed(
  logs: Log[],
  factoryAddress: `0x${string}`
): `0x${string}` | undefined {
  const fac = factoryAddress.toLowerCase();
  for (const log of logs) {
    if (!log.address || log.address.toLowerCase() !== fac) continue;
    try {
      const decoded = decodeEventLog({
        abi: simpleFactoryAbi,
        data: log.data,
        topics: log.topics as [Hex, ...Hex[]],
      });
      if (decoded.eventName === "ContractDeployed" && decoded.args && "instance" in decoded.args) {
        return decoded.args.instance as `0x${string}`;
      }
    } catch {
      /* skip */
    }
  }
  return undefined;
}
