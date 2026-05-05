import path from "node:path";
import dotenv from "dotenv";
import { HardhatUserConfig } from "hardhat/config";

const root = process.cwd();
dotenv.config({ path: path.resolve(root, ".env") });
dotenv.config({ path: path.resolve(root, ".env.local"), override: true });
import "@nomicfoundation/hardhat-toolbox";

const config: HardhatUserConfig = {
  solidity: {
    version: "0.8.24",
    settings: { optimizer: { enabled: true, runs: 200 } },
  },
  paths: {
    sources: "./contracts",
    tests: "./test",
    cache: "./cache",
    artifacts: "./artifacts",
  },
  networks: {
    hardhat: { chainId: 31337 },
    ritual: {
      url: process.env.RITUAL_RPC_URL ?? "https://rpc.ritualfoundation.org",
      chainId: 1979,
      accounts: process.env.DEPLOYER_PRIVATE_KEY
        ? [process.env.DEPLOYER_PRIVATE_KEY]
        : [],
    },
  },
};

export default config;
