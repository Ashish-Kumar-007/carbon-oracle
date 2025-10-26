import { ethers } from 'ethers'

export interface EVVMConfig {
  rpcUrl: string
  privateKey: string
  contractAddress: string
}

export interface TradingStrategy {
  id: string
  creditType: string
  targetPrice: number
  amount: number
  isActive: boolean
  createdAt: number
}

export interface PriceUpdateRequest {
  id: string
  creditType: string
  requestedAt: number
  isProcessed: boolean
  newPrice?: number
}

export class EVVMExecutor {
  private provider: ethers.JsonRpcProvider
  private wallet: ethers.Wallet
  private contract: ethers.Contract
  private isRunning: boolean = false
  private updateInterval: number = 300000 // 5 minutes

  constructor(config: EVVMConfig) {
    this.provider = new ethers.JsonRpcProvider(config.rpcUrl)
    this.wallet = new ethers.Wallet(config.privateKey, this.provider)
    
    // Contract ABI for EVVMExecutor
    const contractABI = [
      "function requestPriceUpdate(string memory creditType) external returns (uint256 requestId)",
      "function processPriceUpdate(uint256 requestId, uint256 newPrice, uint256 confidence) external",
      "function executeStrategy(address user, uint256 strategyId) external",
      "function needsPriceUpdate(string memory creditType) external view returns (bool)",
      "function getPendingPriceUpdates() external view returns (tuple(string creditType, uint256 requestedAt, bool isProcessed, uint256 newPrice)[] memory)",
      "function getUserStrategies(address user) external view returns (tuple(string creditType, uint256 targetPrice, uint256 amount, bool isActive, uint256 createdAt)[] memory)"
    ]
    
    this.contract = new ethers.Contract(config.contractAddress, contractABI, this.wallet)
  }

  /**
   * Start the EVVM executor service
   */
  async start(): Promise<void> {
    if (this.isRunning) {
      console.log('EVVM Executor is already running')
      return
    }

    this.isRunning = true
    console.log('Starting EVVM Executor...')

    // Start price update monitoring
    this.startPriceUpdateMonitoring()
    
    // Start strategy execution monitoring
    this.startStrategyExecutionMonitoring()
  }

  /**
   * Stop the EVVM executor service
   */
  async stop(): Promise<void> {
    this.isRunning = false
    console.log('EVVM Executor stopped')
  }

  /**
   * Monitor and execute price updates
   */
  private async startPriceUpdateMonitoring(): Promise<void> {
    const monitorPrices = async () => {
      if (!this.isRunning) return

      try {
        // Get pending price updates
        const pendingUpdates = await this.contract.getPendingPriceUpdates()
        
        for (const update of pendingUpdates) {
          if (!update.isProcessed) {
            await this.processPriceUpdate(update)
          }
        }

        // Check if any credit types need updates
        const creditTypes = ['VERRA', 'GOLD_STANDARD', 'CARBON_CREDIT']
        for (const creditType of creditTypes) {
          const needsUpdate = await this.contract.needsPriceUpdate(creditType)
          if (needsUpdate) {
            await this.requestPriceUpdate(creditType)
          }
        }
      } catch (error) {
        console.error('Error in price update monitoring:', error)
      }
    }

    // Run immediately
    await monitorPrices()
    
    // Set up interval
    setInterval(monitorPrices, this.updateInterval)
  }

  /**
   * Monitor and execute trading strategies
   */
  private async startStrategyExecutionMonitoring(): Promise<void> {
    const monitorStrategies = async () => {
      if (!this.isRunning) return

      try {
        // Get all user strategies (in a real implementation, you'd track users)
        // For now, we'll simulate with a few addresses
        const userAddresses = [
          '0x1234567890123456789012345678901234567890',
          '0xabcdefabcdefabcdefabcdefabcdefabcdefabcd'
        ]

        for (const userAddress of userAddresses) {
          const strategies = await this.contract.getUserStrategies(userAddress)
          
          for (let i = 0; i < strategies.length; i++) {
            const strategy = strategies[i]
            if (strategy.isActive) {
              await this.checkAndExecuteStrategy(userAddress, i, strategy)
            }
          }
        }
      } catch (error) {
        console.error('Error in strategy execution monitoring:', error)
      }
    }

    // Run immediately
    await monitorStrategies()
    
    // Set up interval (check more frequently for strategies)
    setInterval(monitorStrategies, 60000) // 1 minute
  }

  /**
   * Request price update for a credit type
   */
  private async requestPriceUpdate(creditType: string): Promise<void> {
    try {
      const tx = await this.contract.requestPriceUpdate(creditType)
      await tx.wait()
      console.log(`Price update requested for ${creditType}`)
    } catch (error) {
      console.error(`Error requesting price update for ${creditType}:`, error)
    }
  }

  /**
   * Process a price update with new data
   */
  private async processPriceUpdate(update: any): Promise<void> {
    try {
      // In a real implementation, you would fetch the actual price from Pyth
      // For now, we'll simulate with a random price
      const simulatedPrice = Math.random() * 20 + 10 // $10-$30 range
      const confidence = Math.random() * 0.5 + 0.5 // 50-100% confidence
      
      const tx = await this.contract.processPriceUpdate(
        update.id,
        ethers.parseEther(simulatedPrice.toString()),
        ethers.parseEther(confidence.toString())
      )
      await tx.wait()
      
      console.log(`Price update processed for ${update.creditType}: $${simulatedPrice.toFixed(2)}`)
    } catch (error) {
      console.error(`Error processing price update:`, error)
    }
  }

  /**
   * Check if a strategy should be executed and execute it
   */
  private async checkAndExecuteStrategy(
    userAddress: string, 
    strategyId: number, 
    strategy: any
  ): Promise<void> {
    try {
      // In a real implementation, you would check the current price
      // For now, we'll simulate execution based on random conditions
      const shouldExecute = Math.random() > 0.7 // 30% chance of execution
      
      if (shouldExecute) {
        const tx = await this.contract.executeStrategy(userAddress, strategyId)
        await tx.wait()
        console.log(`Strategy ${strategyId} executed for user ${userAddress}`)
      }
    } catch (error) {
      console.error(`Error executing strategy ${strategyId}:`, error)
    }
  }

  /**
   * Set update interval
   */
  setUpdateInterval(interval: number): void {
    this.updateInterval = interval
  }

  /**
   * Get executor status
   */
  getStatus(): { isRunning: boolean; updateInterval: number } {
    return {
      isRunning: this.isRunning,
      updateInterval: this.updateInterval
    }
  }
}

// Factory function to create EVVM executor
export function createEVVMExecutor(config: EVVMConfig): EVVMExecutor {
  return new EVVMExecutor(config)
}
