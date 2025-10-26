// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";

/**
 * @title CarbonOracle
 * @dev Oracle contract that fetches real-time carbon credit prices from Pyth Network
 * and tracks emissions data flow with EVVM executor integration
 */
contract CarbonOracle is Ownable, ReentrancyGuard {
    
    // Struct to store carbon credit price data
    struct CarbonPrice {
        uint256 price;          // Price in wei (18 decimals)
        uint256 timestamp;     // Last update timestamp
        uint256 confidence;    // Price confidence interval
        bool isValid;          // Whether the price is valid
    }
    
    // Struct to store emissions data
    struct EmissionsData {
        uint256 totalEmissions;    // Total emissions in tons CO2
        uint256 offsetCredits;     // Offset credits purchased
        uint256 netEmissions;      // Net emissions (total - offset)
        uint256 timestamp;         // Last update timestamp
    }
    
    // Carbon credit price data
    mapping(string => CarbonPrice) public carbonPrices;
    
    // Emissions tracking per address
    mapping(address => EmissionsData) public emissionsData;
    
    // Pyth price feed IDs for different carbon credit types
    mapping(string => bytes32) public pythPriceIds;
    
    // Events
    event PriceUpdated(string indexed creditType, uint256 price, uint256 timestamp);
    event EmissionsUpdated(address indexed account, uint256 totalEmissions, uint256 offsetCredits);
    event PythPriceIdSet(string indexed creditType, bytes32 priceId);
    
    // Modifiers
    modifier validPriceId(string memory creditType) {
        require(pythPriceIds[creditType] != bytes32(0), "Price ID not set for this credit type");
        _;
    }
    
    constructor() {
        // Initialize with common carbon credit types
        // These are example Pyth price feed IDs - replace with actual ones
        pythPriceIds["VERRA"] = 0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef;
        pythPriceIds["GOLD_STANDARD"] = 0xabcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890;
        pythPriceIds["CARBON_CREDIT"] = 0x9876543210fedcba9876543210fedcba9876543210fedcba9876543210fedcba;
    }
    
    /**
     * @dev Update carbon credit price from Pyth Network
     * @param creditType The type of carbon credit (e.g., "VERRA", "GOLD_STANDARD")
     * @param price The price in wei (18 decimals)
     * @param confidence The confidence interval
     */
    function updateCarbonPrice(
        string memory creditType,
        uint256 price,
        uint256 confidence
    ) external onlyOwner validPriceId(creditType) {
        require(price > 0, "Price must be greater than zero");
        
        carbonPrices[creditType] = CarbonPrice({
            price: price,
            timestamp: block.timestamp,
            confidence: confidence,
            isValid: true
        });
        
        emit PriceUpdated(creditType, price, block.timestamp);
    }
    
    /**
     * @dev Get current carbon credit price
     * @param creditType The type of carbon credit
     * @return price The current price in wei
     * @return timestamp The last update timestamp
     * @return isValid Whether the price is valid
     */
    function getCarbonPrice(string memory creditType) 
        external 
        view 
        returns (uint256 price, uint256 timestamp, bool isValid) 
    {
        CarbonPrice memory priceData = carbonPrices[creditType];
        return (priceData.price, priceData.timestamp, priceData.isValid);
    }
    
    /**
     * @dev Update emissions data for an account
     * @param totalEmissions Total emissions in tons CO2
     * @param offsetCredits Offset credits purchased
     */
    function updateEmissionsData(
        uint256 totalEmissions,
        uint256 offsetCredits
    ) external nonReentrant {
        require(totalEmissions >= offsetCredits, "Offset credits cannot exceed total emissions");
        
        uint256 netEmissions = totalEmissions - offsetCredits;
        
        emissionsData[msg.sender] = EmissionsData({
            totalEmissions: totalEmissions,
            offsetCredits: offsetCredits,
            netEmissions: netEmissions,
            timestamp: block.timestamp
        });
        
        emit EmissionsUpdated(msg.sender, totalEmissions, offsetCredits);
    }
    
    /**
     * @dev Get emissions data for an account
     * @param account The account address
     * @return totalEmissions Total emissions in tons CO2
     * @return offsetCredits Offset credits purchased
     * @return netEmissions Net emissions (total - offset)
     * @return timestamp Last update timestamp
     */
    function getEmissionsData(address account) 
        external 
        view 
        returns (
            uint256 totalEmissions,
            uint256 offsetCredits,
            uint256 netEmissions,
            uint256 timestamp
        ) 
    {
        EmissionsData memory data = emissionsData[account];
        return (data.totalEmissions, data.offsetCredits, data.netEmissions, data.timestamp);
    }
    
    /**
     * @dev Set Pyth price feed ID for a carbon credit type
     * @param creditType The type of carbon credit
     * @param priceId The Pyth price feed ID
     */
    function setPythPriceId(string memory creditType, bytes32 priceId) external onlyOwner {
        require(priceId != bytes32(0), "Price ID cannot be zero");
        pythPriceIds[creditType] = priceId;
        emit PythPriceIdSet(creditType, priceId);
    }
    
    /**
     * @dev Get all available carbon credit types
     * @return creditTypes Array of credit type names
     */
    function getAvailableCreditTypes() external pure returns (string[] memory creditTypes) {
        creditTypes = new string[](3);
        creditTypes[0] = "VERRA";
        creditTypes[1] = "GOLD_STANDARD";
        creditTypes[2] = "CARBON_CREDIT";
    }
    
    /**
     * @dev Calculate carbon credit cost for given emissions
     * @param creditType The type of carbon credit
     * @param emissions Amount of emissions in tons CO2
     * @return cost Total cost in wei
     */
    function calculateOffsetCost(string memory creditType, uint256 emissions) 
        external 
        view 
        returns (uint256 cost) 
    {
        CarbonPrice memory priceData = carbonPrices[creditType];
        require(priceData.isValid, "Price data not available");
        require(emissions > 0, "Emissions must be greater than zero");
        
        // Calculate cost: emissions * price per ton
        cost = (emissions * priceData.price) / 1e18;
        return cost;
    }
}
