import { PriceServiceConnection } from '@pythnetwork/pyth-sdk-js'

export interface PythPriceData {
  price: number
  confidence: number
  timestamp: number
  isValid: boolean
}

export interface CarbonCreditPrice {
  type: string
  price: number
  confidence: number
  timestamp: number
  isValid: boolean
}

export class PythService {
  private connection: PriceServiceConnection
  private priceIds: Map<string, string> = new Map()

  constructor() {
    this.connection = new PriceServiceConnection(
      process.env.NEXT_PUBLIC_PYTH_PRICE_SERVICE_URL || 'https://hermes.pyth.network',
      {
        priceFeedRequestConfig: {
          binary: true,
        },
      }
    )

    // Initialize with example price IDs (replace with actual Pyth price feed IDs)
    this.priceIds.set('VERRA', '0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef')
    this.priceIds.set('GOLD_STANDARD', '0xabcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890')
    this.priceIds.set('CARBON_CREDIT', '0x9876543210fedcba9876543210fedcba9876543210fedcba9876543210fedcba')
  }

  /**
   * Get current price for a carbon credit type
   */
  async getCarbonCreditPrice(creditType: string): Promise<CarbonCreditPrice> {
    try {
      const priceId = this.priceIds.get(creditType)
      if (!priceId) {
        throw new Error(`Price ID not found for credit type: ${creditType}`)
      }

      const priceFeeds = await this.connection.getLatestPriceFeeds([priceId])
      
      if (!priceFeeds || priceFeeds.length === 0) {
        throw new Error(`No price feed found for ${creditType}`)
      }

      const priceFeed = priceFeeds[0]
      const price = priceFeed.getPriceUnchecked()
      
      return {
        type: creditType,
        price: parseFloat(price.price.toString()) / Math.pow(10, price.expo),
        confidence: parseFloat(price.conf.toString()) / Math.pow(10, price.expo),
        timestamp: price.publishTime,
        isValid: price.price > 0
      }
    } catch (error) {
      console.error(`Error fetching price for ${creditType}:`, error)
      return {
        type: creditType,
        price: 0,
        confidence: 0,
        timestamp: Date.now(),
        isValid: false
      }
    }
  }

  /**
   * Get prices for all supported carbon credit types
   */
  async getAllCarbonCreditPrices(): Promise<CarbonCreditPrice[]> {
    const creditTypes = Array.from(this.priceIds.keys())
    const prices = await Promise.all(
      creditTypes.map(type => this.getCarbonCreditPrice(type))
    )
    return prices
  }

  /**
   * Subscribe to real-time price updates
   */
  async subscribeToPriceUpdates(
    creditType: string,
    callback: (price: CarbonCreditPrice) => void
  ): Promise<() => void> {
    const priceId = this.priceIds.get(creditType)
    if (!priceId) {
      throw new Error(`Price ID not found for credit type: ${creditType}`)
    }

    const subscription = this.connection.subscribePriceFeedUpdates(
      [priceId],
      (priceFeed) => {
        const price = priceFeed.getPriceUnchecked()
        const priceData: CarbonCreditPrice = {
          type: creditType,
          price: parseFloat(price.price.toString()) / Math.pow(10, price.expo),
          confidence: parseFloat(price.conf.toString()) / Math.pow(10, price.expo),
          timestamp: price.publishTime,
          isValid: price.price > 0
        }
        callback(priceData)
      }
    )

    return () => {
      subscription.close()
    }
  }

  /**
   * Add new carbon credit type with Pyth price ID
   */
  addCarbonCreditType(creditType: string, priceId: string): void {
    this.priceIds.set(creditType, priceId)
  }

  /**
   * Get supported carbon credit types
   */
  getSupportedCreditTypes(): string[] {
    return Array.from(this.priceIds.keys())
  }

  /**
   * Validate price data
   */
  private validatePriceData(price: any): boolean {
    return price && 
           price.price > 0 && 
           price.conf > 0 && 
           price.publishTime > 0
  }
}

// Singleton instance
export const pythService = new PythService()
