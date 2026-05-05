import hre from "hardhat";

/** Deploy RitualWen only; other hub addresses stay unchanged. Update `NEXT_PUBLIC_RITUAL_WEN_ADDRESS` in `.env.local`. */
async function main() {
  const { ethers } = hre;
  const [deployer] = await ethers.getSigners();
  if (!deployer) {
    throw new Error(
      "No deployer account. Set DEPLOYER_PRIVATE_KEY in `.env.local` (see README)."
    );
  }
  console.log("Deployer:", deployer.address);

  const RitualWen = await ethers.getContractFactory("RitualWen");
  const wen = await RitualWen.deploy();
  await wen.waitForDeployment();
  const wenAddr = await wen.getAddress();
  console.log("RitualWen deployed:", wenAddr);

  console.log("\n--- .env.local (Wen only; leave other NEXT_PUBLIC_* lines as-is) ---\n");
  console.log(`NEXT_PUBLIC_RITUAL_WEN_ADDRESS=${wenAddr}`);
  console.log("\nRestart `npm run dev` or rebuild after updating.\n");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
