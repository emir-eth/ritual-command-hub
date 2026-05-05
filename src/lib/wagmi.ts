import { createConfig, http } from "wagmi";
import { injected } from "wagmi/connectors";
import { ritualTestnet } from "./chain";

export const wagmiConfig = createConfig({
  chains: [ritualTestnet],
  connectors: [injected({ shimDisconnect: true })],
  transports: {
    [ritualTestnet.id]: http(ritualTestnet.rpcUrls.default.http[0]),
  },
  ssr: true,
});
