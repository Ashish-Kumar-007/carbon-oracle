'use client'

import { useState, useEffect, useMemo, useCallback } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { 
  TrendingUp, 
  Leaf, 
  Activity, 
  DollarSign, 
  Clock, 
  Zap,
  BarChart3,
  Globe
} from 'lucide-react'
import { CarbonPriceCard } from '@/components/CarbonPriceCard'
import { EmissionsTracker } from '@/components/EmissionsTracker'
import { TradingStrategies } from '@/components/TradingStrategies'
import { PriceChart } from '@/components/PriceChart'

// Mock data for demonstration
const mockCarbonPrices = [
  {
    type: 'VERRA',
    price: 15.50,
    change: 2.3,
    confidence: 0.50,
    timestamp: Date.now() - 300000,
    isValid: true
  },
  {
    type: 'GOLD_STANDARD',
    price: 18.75,
    change: -1.2,
    confidence: 0.75,
    timestamp: Date.now() - 180000,
    isValid: true
  },
  {
    type: 'CARBON_CREDIT',
    price: 12.30,
    change: 0.8,
    confidence: 0.30,
    timestamp: Date.now() - 120000,
    isValid: true
  }
]

const mockEmissionsData = {
  totalEmissions: 1250.5,
  offsetCredits: 850.2,
  netEmissions: 400.3,
  lastUpdate: Date.now() - 600000
}

export default function Home() {
  const [carbonPrices, setCarbonPrices] = useState(mockCarbonPrices)
  const [emissionsData, setEmissionsData] = useState(mockEmissionsData)
  const [isConnected, setIsConnected] = useState(false)
  const [activeTab, setActiveTab] = useState('prices')

  // Simulate real-time price updates with React 19 optimizations
  useEffect(() => {
    const interval = setInterval(() => {
      setCarbonPrices(prev => 
        prev.map(price => ({
          ...price,
          price: price.price + (Math.random() - 0.5) * 0.1,
          timestamp: Date.now()
        }))
      )
    }, 5000) // Update every 5 seconds

    return () => clearInterval(interval)
  }, [])

  // Memoize expensive calculations
  const totalOffsetValue = useMemo(() => {
    return carbonPrices.reduce((sum, price) => {
      return sum + (price.price * emissionsData.offsetCredits / 3) // Divide by 3 for demo
    }, 0)
  }, [carbonPrices, emissionsData.offsetCredits])

  // Memoize callback functions
  const handleTabChange = useCallback((value: string) => {
    setActiveTab(value)
  }, [])

  const handleConnect = useCallback(() => {
    setIsConnected(!isConnected)
  }, [isConnected])

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-primary-700 rounded-lg flex items-center justify-center">
                <Leaf className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gradient">Carbon Oracle</h1>
                <p className="text-sm text-gray-600">Real-time Carbon Credit Prices</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <Badge variant={isConnected ? "default" : "secondary"}>
                {isConnected ? "Connected" : "Disconnected"}
              </Badge>
              <Button 
                onClick={handleConnect}
                className="btn-primary"
              >
                {isConnected ? "Disconnect" : "Connect Wallet"}
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="price-card">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Offset Value</p>
                  <p className="text-2xl font-bold text-primary-600">
                    ${totalOffsetValue.toFixed(2)}
                  </p>
                </div>
                <DollarSign className="w-8 h-8 text-primary-500" />
              </div>
            </CardContent>
          </Card>

          <Card className="emissions-card">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Net Emissions</p>
                  <p className="text-2xl font-bold text-carbon-600">
                    {emissionsData.netEmissions.toFixed(1)}t CO₂
                  </p>
                </div>
                <Activity className="w-8 h-8 text-carbon-500" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border border-blue-200">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Offset Credits</p>
                  <p className="text-2xl font-bold text-blue-600">
                    {emissionsData.offsetCredits.toFixed(1)}t
                  </p>
                </div>
                <Leaf className="w-8 h-8 text-blue-500" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border border-purple-200">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Last Update</p>
                  <p className="text-2xl font-bold text-purple-600">
                    <Clock className="w-6 h-6 inline mr-1" />
                    2m
                  </p>
                </div>
                <Zap className="w-8 h-8 text-purple-500" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Dashboard */}
        <Tabs value={activeTab} onValueChange={handleTabChange} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="prices" className="flex items-center space-x-2">
              <TrendingUp className="w-4 h-4" />
              <span>Prices</span>
            </TabsTrigger>
            <TabsTrigger value="emissions" className="flex items-center space-x-2">
              <Activity className="w-4 h-4" />
              <span>Emissions</span>
            </TabsTrigger>
            <TabsTrigger value="trading" className="flex items-center space-x-2">
              <BarChart3 className="w-4 h-4" />
              <span>Trading</span>
            </TabsTrigger>
            <TabsTrigger value="analytics" className="flex items-center space-x-2">
              <Globe className="w-4 h-4" />
              <span>Analytics</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="prices" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="space-y-4">
                <h2 className="text-2xl font-bold text-gray-900">Live Carbon Credit Prices</h2>
                <p className="text-gray-600">Real-time prices from Pyth Network feeds</p>
                <div className="space-y-4">
                  {carbonPrices.map((price, index) => (
                    <CarbonPriceCard key={index} price={price} />
                  ))}
                </div>
              </div>
              <div>
                <PriceChart prices={carbonPrices} />
              </div>
            </div>
          </TabsContent>

          <TabsContent value="emissions" className="space-y-6">
            <EmissionsTracker 
              emissionsData={emissionsData}
              onUpdateEmissions={setEmissionsData}
            />
          </TabsContent>

          <TabsContent value="trading" className="space-y-6">
            <TradingStrategies 
              carbonPrices={carbonPrices}
              isConnected={isConnected}
            />
          </TabsContent>

          <TabsContent value="analytics" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Price Trends</CardTitle>
                  <CardDescription>Historical price movements</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-64 flex items-center justify-center text-gray-500">
                    <BarChart3 className="w-12 h-12" />
                    <p className="ml-2">Chart coming soon</p>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader>
                  <CardTitle>Market Analysis</CardTitle>
                  <CardDescription>Carbon credit market insights</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-64 flex items-center justify-center text-gray-500">
                    <Globe className="w-12 h-12" />
                    <p className="ml-2">Analysis coming soon</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </main>

      {/* Footer */}
      <footer className="bg-white/80 backdrop-blur-sm border-t border-gray-200 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center text-gray-600">
            <p>Carbon Oracle - Powered by Pyth Network & EVVM</p>
            <p className="text-sm mt-2">Real-time carbon credit price oracle for sustainable DeFi</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
