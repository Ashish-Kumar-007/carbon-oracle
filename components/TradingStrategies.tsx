'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { TrendingUp, Target, DollarSign, Clock, AlertCircle } from 'lucide-react'

interface CarbonPrice {
  type: string
  price: number
  change: number
  confidence: number
  timestamp: number
  isValid: boolean
}

interface TradingStrategiesProps {
  carbonPrices: CarbonPrice[]
  isConnected: boolean
}

interface TradingStrategy {
  id: string
  creditType: string
  targetPrice: number
  amount: number
  isActive: boolean
  createdAt: number
}

export function TradingStrategies({ carbonPrices, isConnected }: TradingStrategiesProps) {
  const [strategies, setStrategies] = useState<TradingStrategy[]>([
    {
      id: '1',
      creditType: 'VERRA',
      targetPrice: 14.50,
      amount: 100,
      isActive: true,
      createdAt: Date.now() - 3600000
    },
    {
      id: '2',
      creditType: 'GOLD_STANDARD',
      targetPrice: 20.00,
      amount: 50,
      isActive: false,
      createdAt: Date.now() - 7200000
    }
  ])

  const [newStrategy, setNewStrategy] = useState({
    creditType: 'VERRA',
    targetPrice: '',
    amount: ''
  })

  const [isCreating, setIsCreating] = useState(false)

  const handleCreateStrategy = async () => {
    if (!newStrategy.targetPrice || !newStrategy.amount) return
    
    setIsCreating(true)
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    const strategy: TradingStrategy = {
      id: Date.now().toString(),
      creditType: newStrategy.creditType,
      targetPrice: parseFloat(newStrategy.targetPrice),
      amount: parseFloat(newStrategy.amount),
      isActive: true,
      createdAt: Date.now()
    }
    
    setStrategies(prev => [...prev, strategy])
    setNewStrategy({ creditType: 'VERRA', targetPrice: '', amount: '' })
    setIsCreating(false)
  }

  const toggleStrategy = (id: string) => {
    setStrategies(prev => 
      prev.map(strategy => 
        strategy.id === id 
          ? { ...strategy, isActive: !strategy.isActive }
          : strategy
      )
    )
  }

  const getCurrentPrice = (creditType: string) => {
    const price = carbonPrices.find(p => p.type === creditType)
    return price?.price || 0
  }

  const getStrategyStatus = (strategy: TradingStrategy) => {
    const currentPrice = getCurrentPrice(strategy.creditType)
    if (currentPrice <= strategy.targetPrice) {
      return { status: 'Ready to Execute', color: 'bg-green-100 text-green-800' }
    }
    return { status: 'Waiting', color: 'bg-yellow-100 text-yellow-800' }
  }

  if (!isConnected) {
    return (
      <div className="text-center py-12">
        <AlertCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-gray-900 mb-2">Connect Your Wallet</h3>
        <p className="text-gray-600 mb-4">Connect your wallet to create and manage trading strategies</p>
        <Button>Connect Wallet</Button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Trading Strategies</h2>
        <p className="text-gray-600">Create automated trading strategies for carbon credit purchases</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Create New Strategy */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Target className="w-5 h-5" />
              <span>Create Strategy</span>
            </CardTitle>
            <CardDescription>
              Set up automated carbon credit trading
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Credit Type
              </label>
              <select
                value={newStrategy.creditType}
                onChange={(e) => setNewStrategy(prev => ({ ...prev, creditType: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                {carbonPrices.map(price => (
                  <option key={price.type} value={price.type}>
                    {price.type} (${price.price.toFixed(2)})
                  </option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Target Price ($)
              </label>
              <input
                type="number"
                step="0.01"
                value={newStrategy.targetPrice}
                onChange={(e) => setNewStrategy(prev => ({ ...prev, targetPrice: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="Enter target price"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Amount (tons)
              </label>
              <input
                type="number"
                step="0.1"
                value={newStrategy.amount}
                onChange={(e) => setNewStrategy(prev => ({ ...prev, amount: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="Enter amount"
              />
            </div>
            
            <Button 
              onClick={handleCreateStrategy}
              disabled={isCreating || !newStrategy.targetPrice || !newStrategy.amount}
              className="w-full"
            >
              {isCreating ? 'Creating...' : 'Create Strategy'}
            </Button>
          </CardContent>
        </Card>

        {/* Active Strategies */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <TrendingUp className="w-5 h-5" />
              <span>Active Strategies</span>
            </CardTitle>
            <CardDescription>
              Your automated trading strategies
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {strategies.map(strategy => {
                const currentPrice = getCurrentPrice(strategy.creditType)
                const strategyStatus = getStrategyStatus(strategy)
                
                return (
                  <div key={strategy.id} className="p-4 border border-gray-200 rounded-lg">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center space-x-2">
                        <h4 className="font-semibold text-gray-900">{strategy.creditType}</h4>
                        <Badge className={strategyStatus.color}>
                          {strategyStatus.status}
                        </Badge>
                      </div>
                      <Button
                        size="sm"
                        variant={strategy.isActive ? "destructive" : "default"}
                        onClick={() => toggleStrategy(strategy.id)}
                      >
                        {strategy.isActive ? 'Deactivate' : 'Activate'}
                      </Button>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-gray-600">Target Price</p>
                        <p className="font-semibold">${strategy.targetPrice.toFixed(2)}</p>
                      </div>
                      <div>
                        <p className="text-gray-600">Current Price</p>
                        <p className="font-semibold">${currentPrice.toFixed(2)}</p>
                      </div>
                      <div>
                        <p className="text-gray-600">Amount</p>
                        <p className="font-semibold">{strategy.amount} tons</p>
                      </div>
                      <div>
                        <p className="text-gray-600">Total Value</p>
                        <p className="font-semibold">${(strategy.amount * strategy.targetPrice).toFixed(2)}</p>
                      </div>
                    </div>
                    
                    <div className="mt-3 flex items-center space-x-2 text-xs text-gray-500">
                      <Clock className="w-3 h-3" />
                      <span>Created {new Date(strategy.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Strategy Performance */}
      <Card>
        <CardHeader>
          <CardTitle>Strategy Performance</CardTitle>
          <CardDescription>
            Track your automated trading performance
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <p className="text-sm text-gray-600 mb-1">Executed Strategies</p>
              <p className="text-2xl font-bold text-green-600">3</p>
            </div>
            
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <p className="text-sm text-gray-600 mb-1">Total Volume</p>
              <p className="text-2xl font-bold text-blue-600">250t</p>
            </div>
            
            <div className="text-center p-4 bg-purple-50 rounded-lg">
              <p className="text-sm text-gray-600 mb-1">Average Price</p>
              <p className="text-2xl font-bold text-purple-600">$15.20</p>
            </div>
            
            <div className="text-center p-4 bg-yellow-50 rounded-lg">
              <p className="text-sm text-gray-600 mb-1">Savings</p>
              <p className="text-2xl font-bold text-yellow-600">$1,250</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
