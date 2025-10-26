const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("CarbonOracle", function () {
  let carbonOracle;
  let owner;
  let addr1;
  let addr2;

  beforeEach(async function () {
    [owner, addr1, addr2] = await ethers.getSigners();
    
    const CarbonOracle = await ethers.getContractFactory("CarbonOracle");
    carbonOracle = await CarbonOracle.deploy();
    await carbonOracle.waitForDeployment();
  });

  describe("Deployment", function () {
    it("Should set the right owner", async function () {
      expect(await carbonOracle.owner()).to.equal(owner.address);
    });

    it("Should initialize with default Pyth price IDs", async function () {
      const verraPriceId = await carbonOracle.pythPriceIds("VERRA");
      const goldStandardPriceId = await carbonOracle.pythPriceIds("GOLD_STANDARD");
      const carbonCreditPriceId = await carbonOracle.pythPriceIds("CARBON_CREDIT");
      
      expect(verraPriceId).to.not.equal(ethers.ZeroAddress);
      expect(goldStandardPriceId).to.not.equal(ethers.ZeroAddress);
      expect(carbonCreditPriceId).to.not.equal(ethers.ZeroAddress);
    });
  });

  describe("Price Updates", function () {
    it("Should update carbon credit price", async function () {
      const price = ethers.parseEther("15.50");
      const confidence = ethers.parseEther("0.50");
      
      await expect(carbonOracle.updateCarbonPrice("VERRA", price, confidence))
        .to.emit(carbonOracle, "PriceUpdated")
        .withArgs("VERRA", price, await getCurrentTimestamp());
    });

    it("Should get carbon credit price", async function () {
      const price = ethers.parseEther("15.50");
      const confidence = ethers.parseEther("0.50");
      
      await carbonOracle.updateCarbonPrice("VERRA", price, confidence);
      
      const [retrievedPrice, timestamp, isValid] = await carbonOracle.getCarbonPrice("VERRA");
      expect(retrievedPrice).to.equal(price);
      expect(isValid).to.be.true;
    });

    it("Should reject zero price", async function () {
      await expect(
        carbonOracle.updateCarbonPrice("VERRA", 0, ethers.parseEther("0.50"))
      ).to.be.revertedWith("Price must be greater than zero");
    });

    it("Should reject update for unset credit type", async function () {
      await expect(
        carbonOracle.updateCarbonPrice("UNKNOWN", ethers.parseEther("15.50"), ethers.parseEther("0.50"))
      ).to.be.revertedWith("Price ID not set for this credit type");
    });
  });

  describe("Emissions Tracking", function () {
    it("Should update emissions data", async function () {
      const totalEmissions = ethers.parseEther("100"); // 100 tons CO2
      const offsetCredits = ethers.parseEther("50");   // 50 tons offset
      
      await expect(carbonOracle.connect(addr1).updateEmissionsData(totalEmissions, offsetCredits))
        .to.emit(carbonOracle, "EmissionsUpdated")
        .withArgs(addr1.address, totalEmissions, offsetCredits);
    });

    it("Should get emissions data", async function () {
      const totalEmissions = ethers.parseEther("100");
      const offsetCredits = ethers.parseEther("50");
      
      await carbonOracle.connect(addr1).updateEmissionsData(totalEmissions, offsetCredits);
      
      const [retrievedTotal, retrievedOffset, retrievedNet, timestamp] = 
        await carbonOracle.getEmissionsData(addr1.address);
      
      expect(retrievedTotal).to.equal(totalEmissions);
      expect(retrievedOffset).to.equal(offsetCredits);
      expect(retrievedNet).to.equal(totalEmissions - offsetCredits);
    });

    it("Should reject offset credits exceeding total emissions", async function () {
      const totalEmissions = ethers.parseEther("50");
      const offsetCredits = ethers.parseEther("100");
      
      await expect(
        carbonOracle.connect(addr1).updateEmissionsData(totalEmissions, offsetCredits)
      ).to.be.revertedWith("Offset credits cannot exceed total emissions");
    });
  });

  describe("Cost Calculation", function () {
    it("Should calculate offset cost", async function () {
      const price = ethers.parseEther("15.50");
      const confidence = ethers.parseEther("0.50");
      const emissions = ethers.parseEther("10"); // 10 tons
      
      await carbonOracle.updateCarbonPrice("VERRA", price, confidence);
      
      const cost = await carbonOracle.calculateOffsetCost("VERRA", emissions);
      const expectedCost = (emissions * price) / ethers.parseEther("1");
      
      expect(cost).to.equal(expectedCost);
    });

    it("Should reject cost calculation for invalid price", async function () {
      await expect(
        carbonOracle.calculateOffsetCost("VERRA", ethers.parseEther("10"))
      ).to.be.revertedWith("Price data not available");
    });
  });

  describe("Access Control", function () {
    it("Should reject non-owner price updates", async function () {
      await expect(
        carbonOracle.connect(addr1).updateCarbonPrice("VERRA", ethers.parseEther("15.50"), ethers.parseEther("0.50"))
      ).to.be.revertedWith("Ownable: caller is not the owner");
    });

    it("Should allow owner to set Pyth price ID", async function () {
      const newPriceId = ethers.keccak256(ethers.toUtf8Bytes("NEW_PRICE_ID"));
      
      await expect(carbonOracle.setPythPriceId("NEW_TYPE", newPriceId))
        .to.emit(carbonOracle, "PythPriceIdSet")
        .withArgs("NEW_TYPE", newPriceId);
    });
  });
});

// Helper function to get current timestamp
async function getCurrentTimestamp() {
  const block = await ethers.provider.getBlock("latest");
  return block.timestamp;
}
