import hre from "hardhat";

async function main() {
  const { ethers } = hre;

  const [deployer] = await ethers.getSigners();
  if (!deployer) {
    throw new Error(
      "No deployer account. For network `ritual`, set DEPLOYER_PRIVATE_KEY in `.env.local` (project root; see README)."
    );
  }
  console.log("Deployer:", deployer.address);

  const RitualGM = await ethers.getContractFactory("RitualGM");
  const gm = await RitualGM.deploy();
  await gm.waitForDeployment();
  const gmAddr = await gm.getAddress();
  console.log("RitualGM:", gmAddr);

  const RitualWen = await ethers.getContractFactory("RitualWen");
  const wen = await RitualWen.deploy();
  await wen.waitForDeployment();
  const wenAddr = await wen.getAddress();
  console.log("RitualWen:", wenAddr);

  const RitualGuestbook = await ethers.getContractFactory("RitualGuestbook");
  const guestbook = await RitualGuestbook.deploy();
  await guestbook.waitForDeployment();
  const gbAddr = await guestbook.getAddress();
  console.log("RitualGuestbook:", gbAddr);

  const SimpleTemplateFactory = await ethers.getContractFactory("SimpleTemplateFactory");
  const factory = await SimpleTemplateFactory.deploy();
  await factory.waitForDeployment();
  const facAddr = await factory.getAddress();
  console.log("SimpleTemplateFactory:", facAddr);

  const RitualAIActionLog = await ethers.getContractFactory("RitualAIActionLog");
  const aiLog = await RitualAIActionLog.deploy();
  await aiLog.waitForDeployment();
  const aiAddr = await aiLog.getAddress();
  console.log("RitualAIActionLog:", aiAddr);

  console.log("\n--- Add to .env.local ---\n");
  console.log(`NEXT_PUBLIC_RITUAL_GM_ADDRESS=${gmAddr}`);
  console.log(`NEXT_PUBLIC_RITUAL_WEN_ADDRESS=${wenAddr}`);
  console.log(`NEXT_PUBLIC_RITUAL_GUESTBOOK_ADDRESS=${gbAddr}`);
  console.log(`NEXT_PUBLIC_SIMPLE_FACTORY_ADDRESS=${facAddr}`);
  console.log(`NEXT_PUBLIC_RITUAL_AI_ACTION_LOG_ADDRESS=${aiAddr}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
