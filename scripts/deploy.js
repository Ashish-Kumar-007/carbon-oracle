const { ethers } = require("hardhat");

async function main() {
  console.log("Deploying Carbon Oracle contracts...");

  // Get the contract factories
  const CarbonOracle = await ethers.getContractFactory("CarbonOracle");
  const EVVMExecutor = await ethers.getContractFactory("EVVMExecutor");

  // Deploy CarbonOracle
  console.log("Deploying CarbonOracle...");
  const carbonOracle = await CarbonOracle.deploy();
  await carbonOracle.waitForDeployment();
  const carbonOracleAddress = await carbonOracle.getAddress();
  console.log("CarbonOracle deployed to:", carbonOracleAddress);

  // Deploy EVVMExecutor
  console.log("Deploying EVVMExecutor...");
  const evvmExecutor = await EVVMExecutor.deploy();
  await evvmExecutor.waitForDeployment();
  const evvmExecutorAddress = await evvmExecutor.getAddress();
  console.log("EVVMExecutor deployed to:", evvmExecutorAddress);

  // Set up initial configuration
  console.log("Setting up initial configuration...");
  
  // Set EVVM executor (for now, set to the contract owner)
  const [owner] = await ethers.getSigners();
  await evvmExecutor.setEVVMExecutor(owner.address);
  console.log("EVVM executor set to:", owner.address);

  // Set update interval to 5 minutes
  await evvmExecutor.setUpdateInterval(300);
  console.log("Update interval set to 300 seconds (5 minutes)");

  // Update some initial carbon credit prices (example data)
  const examplePrices = [
    { type: "VERRA", price: ethers.parseEther("15.50") }, // $15.50 per ton
    { type: "GOLD_STANDARD", price: ethers.parseEther("18.75") }, // $18.75 per ton
    { type: "CARBON_CREDIT", price: ethers.parseEther("12.30") } // $12.30 per ton
  ];

  for (const priceData of examplePrices) {
    await carbonOracle.updateCarbonPrice(
      priceData.type,
      priceData.price,
      ethers.parseEther("0.50") // $0.50 confidence interval
    );
    console.log(`Updated ${priceData.type} price to ${ethers.formatEther(priceData.price)} ETH`);
  }

  console.log("\n=== Deployment Summary ===");
  console.log("CarbonOracle Address:", carbonOracleAddress);
  console.log("EVVMExecutor Address:", evvmExecutorAddress);
  console.log("Owner Address:", owner.address);
  console.log("\nContract addresses saved to deployment info.");

  // Save deployment info
  const deploymentInfo = {
    network: "localhost",
    carbonOracle: carbonOracleAddress,
    evvmExecutor: evvmExecutorAddress,
    owner: owner.address,
    timestamp: new Date().toISOString()
  };

  console.log("\nDeployment completed successfully!");
  console.log("You can now start the frontend with: npm run dev");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
