const { ethers } = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  console.log("🚀 Deploying Carbon Oracle contracts...");
  console.log("Network:", await ethers.provider.getNetwork());

  // Get the contract factories
  const CarbonOracle = await ethers.getContractFactory("CarbonOracle");
  const EVVMExecutor = await ethers.getContractFactory("EVVMExecutor");

  // Deploy CarbonOracle
  console.log("\n📄 Deploying CarbonOracle...");
  const carbonOracle = await CarbonOracle.deploy();
  await carbonOracle.waitForDeployment();
  const carbonOracleAddress = await carbonOracle.getAddress();
  console.log("✅ CarbonOracle deployed to:", carbonOracleAddress);

  // Deploy EVVMExecutor
  console.log("\n⚡ Deploying EVVMExecutor...");
  const evvmExecutor = await EVVMExecutor.deploy();
  await evvmExecutor.waitForDeployment();
  const evvmExecutorAddress = await evvmExecutor.getAddress();
  console.log("✅ EVVMExecutor deployed to:", evvmExecutorAddress);

  // Set up initial configuration
  console.log("\n🔧 Setting up initial configuration...");
  
  // Set EVVM executor (for now, set to the contract owner)
  const [owner] = await ethers.getSigners();
  await evvmExecutor.setEVVMExecutor(owner.address);
  console.log("✅ EVVM executor set to:", owner.address);

  // Set update interval to 5 minutes
  await evvmExecutor.setUpdateInterval(300);
  console.log("✅ Update interval set to 300 seconds (5 minutes)");

  // Update some initial carbon credit prices (example data)
  console.log("\n💰 Setting initial carbon credit prices...");
  const examplePrices = [
    { type: "VERRA", price: ethers.parseEther("15.50") }, // $15.50 per ton
    { type: "GOLD_STANDARD", price: ethers.parseEther("18.75") }, // $18.75 per ton
    { type: "CARBON_CREDIT", price: ethers.parseEther("12.30") } // $12.30 per ton
  ];

  for (const priceData of examplePrices) {
    const tx = await carbonOracle.updateCarbonPrice(
      priceData.type,
      priceData.price,
      ethers.parseEther("0.50") // $0.50 confidence interval
    );
    await tx.wait();
    console.log(`✅ Updated ${priceData.type} price to ${ethers.formatEther(priceData.price)} ETH`);
  }

  // Get gas estimates
  console.log("\n⛽ Gas Usage:");
  const carbonOracleGas = await carbonOracle.deploymentTransaction()?.gasLimit;
  const evvmExecutorGas = await evvmExecutor.deploymentTransaction()?.gasLimit;
  
  if (carbonOracleGas) {
    console.log(`   CarbonOracle: ${carbonOracleGas.toString()} gas`);
  }
  if (evvmExecutorGas) {
    console.log(`   EVVMExecutor: ${evvmExecutorGas.toString()} gas`);
  }

  // Save deployment info
  const deploymentInfo = {
    network: (await ethers.provider.getNetwork()).name,
    chainId: (await ethers.provider.getNetwork()).chainId,
    carbonOracle: carbonOracleAddress,
    evvmExecutor: evvmExecutorAddress,
    owner: owner.address,
    timestamp: new Date().toISOString(),
    gasUsed: {
      carbonOracle: carbonOracleGas?.toString(),
      evvmExecutor: evvmExecutorGas?.toString()
    }
  };

  // Create deployments directory if it doesn't exist
  const deploymentsDir = path.join(__dirname, "../deployments");
  if (!fs.existsSync(deploymentsDir)) {
    fs.mkdirSync(deploymentsDir, { recursive: true });
  }

  // Save deployment info to file
  const deploymentFile = path.join(deploymentsDir, `${deploymentInfo.network}-${Date.now()}.json`);
  fs.writeFileSync(deploymentFile, JSON.stringify(deploymentInfo, null, 2));

  console.log("\n📋 === Deployment Summary ===");
  console.log("🌐 Network:", deploymentInfo.network);
  console.log("🔗 Chain ID:", deploymentInfo.chainId);
  console.log("📄 CarbonOracle:", carbonOracleAddress);
  console.log("⚡ EVVMExecutor:", evvmExecutorAddress);
  console.log("👤 Owner:", owner.address);
  console.log("💾 Deployment info saved to:", deploymentFile);

  console.log("\n🎉 Deployment completed successfully!");
  console.log("🚀 You can now start the frontend with: npm run dev");
  console.log("🔍 Verify contracts with: npm run verify");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Deployment failed:", error);
    process.exit(1);
  });
