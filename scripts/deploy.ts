import { ethers } from "hardhat";

async function main() {
  const [deployer] = await ethers.getSigners();

  console.log("Deploying contracts with the account:", deployer.address);
  console.log("Account balance:", (await ethers.provider.getBalance(deployer.address)).toString());

  // Get fund recipient from environment or use deployer address
  const fundRecipient = process.env.FUND_RECIPIENT || deployer.address;

  // Base URI for token metadata (can be updated later)
  // Leave empty to use on-chain metadata
  const baseTokenURI = process.env.BASE_TOKEN_URI || "";

  console.log("Fund recipient:", fundRecipient);
  console.log("Base token URI:", baseTokenURI || "(on-chain metadata)");

  const SolarLanternNFT = await ethers.getContractFactory("SolarLanternNFT");
  const contract = await SolarLanternNFT.deploy(fundRecipient, baseTokenURI);

  await contract.waitForDeployment();
  const contractAddress = await contract.getAddress();

  console.log("\n=================================");
  console.log("SolarLanternNFT deployed to:", contractAddress);
  console.log("=================================\n");

  console.log("Next steps:");
  console.log("1. Update your .env file with:");
  console.log(`   NEXT_PUBLIC_CONTRACT_ADDRESS_TESTNET=${contractAddress}`);
  console.log("   or");
  console.log(`   NEXT_PUBLIC_CONTRACT_ADDRESS_MAINNET=${contractAddress}`);
  console.log("\n2. Start a campaign:");
  console.log("   npx hardhat console --network baseSepolia");
  console.log(`   const contract = await ethers.getContractAt("SolarLanternNFT", "${contractAddress}")`);
  console.log("   await contract.startCampaign(100)");
  console.log("\n3. Verify contract (optional):");
  console.log(`   npx hardhat verify --network baseSepolia ${contractAddress} "${fundRecipient}" "${baseTokenURI}"`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
