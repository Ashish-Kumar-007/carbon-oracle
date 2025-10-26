'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { TrendingUp, TrendingDown, Activity } from 'lucide-react'

interface CarbonPrice {
  type: string
  price: number
  change: number
  confidence: number
  timestamp: number
  isValid: boolean
}

interface PriceChartProps {
  prices: CarbonPrice[]
}

export function PriceChart({ prices }: PriceChartProps) {
  const [selectedType, setSelectedType] = useState(prices[0]?.type || 'VERRA')
  const [chartData, setChartData] = useState<Array<{ time: string; price: number }>>([])

  // Generate mock historical data
  useEffect(() => {
    const generateChartData = () => {
      const data = []
      const now = Date.now()
      const selectedPrice = prices.find(p => p.type === selectedType)
      
      if (!selectedPrice) return []

      // Generate 24 hours of data
      for (let i = 23; i >= 0; i--) {
        const time = new Date(now - i * 60 * 60 * 1000)
        const basePrice = selectedPrice.price
        const variation = (Math.random() - 0.5) * 2 // ±$1 variation
        const price = Math.max(0, basePrice + variation)
        
        data.push({
          time: time.toLocaleTimeString('en-US', { 
            hour: '2-digit', 
            minute: '2-digit' 
          }),
          price: parseFloat(price.toFixed(2))
        })
      }
      
      return data
    }

    setChartData(generateChartData())
  }, [selectedType, prices])

  const selectedPrice = prices.find(p => p.type === selectedType)
  const maxPrice = Math.max(...chartData.map(d => d.price))
  const minPrice = Math.min(...chartData.map(d => d.price))

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center space-x-2">
            <Activity className="w-5 h-5" />
            <span>Price Chart</span>
          </CardTitle>
          <div className="flex space-x-2">
            {prices.map(price => (
              <button
                key={price.type}
                onClick={() => setSelectedType(price.type)}
                className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                  selectedType === price.type
                    ? 'bg-primary-100 text-primary-800'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {price.type}
              </button>
            ))}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {selectedPrice && (
          <div className="space-y-4">
            {/* Current Price Info */}
            <div className="flex items-center justify-between">
              <div>
                <p className="text-3xl font-bold text-gray-900">
                  ${selectedPrice.price.toFixed(2)}
                </p>
                <p className="text-sm text-gray-600">per ton CO₂</p>
              </div>
              <div className="flex items-center space-x-4">
                <div className="text-right">
                  <p className="text-sm text-gray-600">24h Change</p>
                  <div className={`flex items-center space-x-1 ${
                    selectedPrice.change > 0 ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {selectedPrice.change > 0 ? (
                      <TrendingUp className="w-4 h-4" />
                    ) : (
                      <TrendingDown className="w-4 h-4" />
                    )}
                    <span className="font-semibold">
                      {selectedPrice.change > 0 ? '+' : ''}{selectedPrice.change.toFixed(1)}%
                    </span>
                  </div>
                </div>
                <Badge variant="outline">
                  Confidence: {(selectedPrice.confidence * 100).toFixed(0)}%
                </Badge>
              </div>
            </div>

            {/* Simple Chart Visualization */}
            <div className="h-64 bg-gray-50 rounded-lg p-4">
              <div className="h-full flex items-end space-x-1">
                {chartData.map((point, index) => {
                  const height = ((point.price - minPrice) / (maxPrice - minPrice)) * 100
                  return (
                    <div
                      key={index}
                      className="flex-1 bg-gradient-to-t from-primary-500 to-primary-300 rounded-sm opacity-80 hover:opacity-100 transition-opacity"
                      style={{ height: `${Math.max(height, 5)}%` }}
                      title={`${point.time}: $${point.price}`}
                    />
                  )
                })}
              </div>
            </div>

            {/* Chart Stats */}
            <div className="grid grid-cols-3 gap-4 text-center">
              <div className="p-3 bg-green-50 rounded-lg">
                <p className="text-sm text-gray-600">24h High</p>
                <p className="font-semibold text-green-600">${maxPrice.toFixed(2)}</p>
              </div>
              <div className="p-3 bg-red-50 rounded-lg">
                <p className="text-sm text-gray-600">24h Low</p>
                <p className="font-semibold text-red-600">${minPrice.toFixed(2)}</p>
              </div>
              <div className="p-3 bg-blue-50 rounded-lg">
                <p className="text-sm text-gray-600">Volume</p>
                <p className="font-semibold text-blue-600">1.2M tons</p>
              </div>
            </div>

            {/* Price Range Indicator */}
            <div className="space-y-2">
              <p className="text-sm text-gray-600">Price Range (24h)</p>
              <div className="relative h-2 bg-gray-200 rounded-full">
                <div 
                  className="absolute h-2 bg-gradient-to-r from-primary-500 to-primary-300 rounded-full"
                  style={{
                    left: '0%',
                    width: '100%'
                  }}
                />
                <div 
                  className="absolute w-3 h-3 bg-primary-600 rounded-full -top-0.5 transform -translate-x-1/2"
                  style={{
                    left: `${((selectedPrice.price - minPrice) / (maxPrice - minPrice)) * 100}%`
                  }}
                />
              </div>
              <div className="flex justify-between text-xs text-gray-500">
                <span>${minPrice.toFixed(2)}</span>
                <span>Current: ${selectedPrice.price.toFixed(2)}</span>
                <span>${maxPrice.toFixed(2)}</span>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
