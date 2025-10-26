// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "./CarbonOracle.sol";

/**
 * @title EVVMExecutor
 * @dev EVVM executor contract for fast price updates and automated carbon credit trading
 * This contract integrates with EVVM for high-frequency price updates and automated execution
 */
contract EVVMExecutor is CarbonOracle {
    
    // Struct for automated trading strategies
    struct TradingStrategy {
        string creditType;          // Type of carbon credit
        uint256 targetPrice;       // Target price for execution
        uint256 amount;            // Amount to trade
        bool isActive;             // Whether strategy is active
        uint256 createdAt;         // Strategy creation timestamp
    }
    
    // Struct for price update requests
    struct PriceUpdateRequest {
        string creditType;
        uint256 requestedAt;
        bool isProcessed;
        uint256 newPrice;
    }
    
    // EVVM configuration
    address public evvmExecutor;
    uint256 public updateInterval = 300; // 5 minutes default
    uint256 public lastUpdateTime;
    
    // Trading strategies per user
    mapping(address => TradingStrategy[]) public userStrategies;
    
    // Price update requests
    PriceUpdateRequest[] public priceUpdateRequests;
    
    // Events
    event StrategyCreated(address indexed user, uint256 strategyId, string creditType, uint256 targetPrice);
    event StrategyExecuted(address indexed user, uint256 strategyId, uint256 executedPrice);
    event PriceUpdateRequested(string indexed creditType, uint256 requestId);
    event EVVMExecutorSet(address indexed executor);
    event UpdateIntervalSet(uint256 newInterval);
    
    // Modifiers
    modifier onlyEVVMExecutor() {
        require(msg.sender == evvmExecutor, "Only EVVM executor can call this function");
        _;
    }
    
    modifier validStrategy(uint256 strategyId) {
        require(strategyId < userStrategies[msg.sender].length, "Invalid strategy ID");
        require(userStrategies[msg.sender][strategyId].isActive, "Strategy is not active");
        _;
    }
    
    constructor() CarbonOracle() {
        // Initialize EVVM executor (to be set by owner)
        evvmExecutor = address(0);
    }
    
    /**
     * @dev Set EVVM executor address
     * @param executor The EVVM executor address
     */
    function setEVVMExecutor(address executor) external onlyOwner {
        require(executor != address(0), "Invalid executor address");
        evvmExecutor = executor;
        emit EVVMExecutorSet(executor);
    }
    
    /**
     * @dev Set price update interval
     * @param interval New update interval in seconds
     */
    function setUpdateInterval(uint256 interval) external onlyOwner {
        require(interval > 0, "Interval must be greater than zero");
        updateInterval = interval;
        emit UpdateIntervalSet(interval);
    }
    
    /**
     * @dev Create automated trading strategy
     * @param creditType Type of carbon credit
     * @param targetPrice Target price for execution
     * @param amount Amount to trade
     * @return strategyId The created strategy ID
     */
    function createTradingStrategy(
        string memory creditType,
        uint256 targetPrice,
        uint256 amount
    ) external returns (uint256 strategyId) {
        require(targetPrice > 0, "Target price must be greater than zero");
        require(amount > 0, "Amount must be greater than zero");
        require(pythPriceIds[creditType] != bytes32(0), "Credit type not supported");
        
        strategyId = userStrategies[msg.sender].length;
        userStrategies[msg.sender].push(TradingStrategy({
            creditType: creditType,
            targetPrice: targetPrice,
            amount: amount,
            isActive: true,
            createdAt: block.timestamp
        }));
        
        emit StrategyCreated(msg.sender, strategyId, creditType, targetPrice);
        return strategyId;
    }
    
    /**
     * @dev Execute trading strategy (called by EVVM executor)
     * @param user User address
     * @param strategyId Strategy ID to execute
     */
    function executeStrategy(address user, uint256 strategyId) 
        external 
        onlyEVVMExecutor 
        nonReentrant 
    {
        require(strategyId < userStrategies[user].length, "Invalid strategy ID");
        TradingStrategy storage strategy = userStrategies[user][strategyId];
        require(strategy.isActive, "Strategy is not active");
        
        // Get current price
        CarbonPrice memory currentPrice = carbonPrices[strategy.creditType];
        require(currentPrice.isValid, "Price data not available");
        
        // Check if target price is reached
        if (currentPrice.price <= strategy.targetPrice) {
            // Execute the strategy
            strategy.isActive = false;
            
            // Update emissions data (simulate offset purchase)
            EmissionsData storage userEmissions = emissionsData[user];
            userEmissions.offsetCredits += strategy.amount;
            userEmissions.netEmissions = userEmissions.totalEmissions - userEmissions.offsetCredits;
            userEmissions.timestamp = block.timestamp;
            
            emit StrategyExecuted(user, strategyId, currentPrice.price);
            emit EmissionsUpdated(user, userEmissions.totalEmissions, userEmissions.offsetCredits);
        }
    }
    
    /**
     * @dev Request price update from EVVM executor
     * @param creditType Type of carbon credit to update
     * @return requestId The request ID
     */
    function requestPriceUpdate(string memory creditType) 
        external 
        onlyEVVMExecutor 
        returns (uint256 requestId) 
    {
        require(pythPriceIds[creditType] != bytes32(0), "Credit type not supported");
        
        requestId = priceUpdateRequests.length;
        priceUpdateRequests.push(PriceUpdateRequest({
            creditType: creditType,
            requestedAt: block.timestamp,
            isProcessed: false,
            newPrice: 0
        }));
        
        emit PriceUpdateRequested(creditType, requestId);
        return requestId;
    }
    
    /**
     * @dev Process price update request (called by EVVM executor with Pyth data)
     * @param requestId Request ID to process
     * @param newPrice New price from Pyth Network
     * @param confidence Price confidence interval
     */
    function processPriceUpdate(
        uint256 requestId,
        uint256 newPrice,
        uint256 confidence
    ) external onlyEVVMExecutor {
        require(requestId < priceUpdateRequests.length, "Invalid request ID");
        PriceUpdateRequest storage request = priceUpdateRequests[requestId];
        require(!request.isProcessed, "Request already processed");
        require(newPrice > 0, "Invalid price");
        
        // Update the price
        carbonPrices[request.creditType] = CarbonPrice({
            price: newPrice,
            timestamp: block.timestamp,
            confidence: confidence,
            isValid: true
        });
        
        // Mark request as processed
        request.isProcessed = true;
        request.newPrice = newPrice;
        
        emit PriceUpdated(request.creditType, newPrice, block.timestamp);
    }
    
    /**
     * @dev Get user's trading strategies
     * @param user User address
     * @return strategies Array of user's strategies
     */
    function getUserStrategies(address user) 
        external 
        view 
        returns (TradingStrategy[] memory strategies) 
    {
        return userStrategies[user];
    }
    
    /**
     * @dev Get pending price update requests
     * @return requests Array of pending requests
     */
    function getPendingPriceUpdates() 
        external 
        view 
        returns (PriceUpdateRequest[] memory requests) 
    {
        uint256 pendingCount = 0;
        for (uint256 i = 0; i < priceUpdateRequests.length; i++) {
            if (!priceUpdateRequests[i].isProcessed) {
                pendingCount++;
            }
        }
        
        requests = new PriceUpdateRequest[](pendingCount);
        uint256 index = 0;
        for (uint256 i = 0; i < priceUpdateRequests.length; i++) {
            if (!priceUpdateRequests[i].isProcessed) {
                requests[index] = priceUpdateRequests[i];
                index++;
            }
        }
    }
    
    /**
     * @dev Check if price update is needed
     * @param creditType Type of carbon credit
     * @return needsUpdate Whether update is needed
     */
    function needsPriceUpdate(string memory creditType) 
        external 
        view 
        returns (bool needsUpdate) 
    {
        CarbonPrice memory priceData = carbonPrices[creditType];
        return (block.timestamp - priceData.timestamp) > updateInterval;
    }
    
    /**
     * @dev Deactivate trading strategy
     * @param strategyId Strategy ID to deactivate
     */
    function deactivateStrategy(uint256 strategyId) external {
        require(strategyId < userStrategies[msg.sender].length, "Invalid strategy ID");
        userStrategies[msg.sender][strategyId].isActive = false;
    }
}
