'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { TrendingUp, TrendingDown, Clock, Shield } from 'lucide-react'

interface CarbonPrice {
  type: string
  price: number
  change: number
  confidence: number
  timestamp: number
  isValid: boolean
}

interface CarbonPriceCardProps {
  price: CarbonPrice
}

export function CarbonPriceCard({ price }: CarbonPriceCardProps) {
  const [timeAgo, setTimeAgo] = useState('')

  useEffect(() => {
    const updateTimeAgo = () => {
      const now = Date.now()
      const diff = now - price.timestamp
      const minutes = Math.floor(diff / 60000)
      const seconds = Math.floor((diff % 60000) / 1000)
      
      if (minutes > 0) {
        setTimeAgo(`${minutes}m ago`)
      } else {
        setTimeAgo(`${seconds}s ago`)
      }
    }

    updateTimeAgo()
    const interval = setInterval(updateTimeAgo, 1000)
    return () => clearInterval(interval)
  }, [price.timestamp])

  const getChangeColor = (change: number) => {
    if (change > 0) return 'text-green-600'
    if (change < 0) return 'text-red-600'
    return 'text-gray-600'
  }

  const getChangeIcon = (change: number) => {
    if (change > 0) return <TrendingUp className="w-4 h-4" />
    if (change < 0) return <TrendingDown className="w-4 h-4" />
    return null
  }

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.7) return 'bg-green-100 text-green-800'
    if (confidence >= 0.4) return 'bg-yellow-100 text-yellow-800'
    return 'bg-red-100 text-red-800'
  }

  return (
    <Card className={`transition-all duration-200 hover:shadow-lg ${
      price.isValid ? 'border-green-200 bg-green-50/50' : 'border-red-200 bg-red-50/50'
    }`}>
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className={`w-3 h-3 rounded-full ${
              price.isValid ? 'bg-green-500 animate-pulse' : 'bg-red-500'
            }`} />
            <h3 className="text-lg font-semibold text-gray-900">{price.type}</h3>
            <Badge variant="outline" className="text-xs">
              Carbon Credit
            </Badge>
          </div>
          <div className="flex items-center space-x-2 text-sm text-gray-500">
            <Clock className="w-4 h-4" />
            <span>{timeAgo}</span>
          </div>
        </div>

        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-3xl font-bold text-gray-900">
              ${price.price.toFixed(2)}
            </p>
            <p className="text-sm text-gray-600">per ton CO₂</p>
          </div>
          <div className={`flex items-center space-x-1 ${getChangeColor(price.change)}`}>
            {getChangeIcon(price.change)}
            <span className="font-medium">
              {price.change > 0 ? '+' : ''}{price.change.toFixed(1)}%
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Shield className="w-4 h-4 text-gray-500" />
            <span className="text-sm text-gray-600">Confidence:</span>
            <Badge className={getConfidenceColor(price.confidence)}>
              {(price.confidence * 100).toFixed(0)}%
            </Badge>
          </div>
          <div className="text-xs text-gray-500">
            Source: Pyth Network
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
