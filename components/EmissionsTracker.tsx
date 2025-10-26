'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Activity, Leaf, TrendingDown, Plus, Minus } from 'lucide-react'

interface EmissionsData {
  totalEmissions: number
  offsetCredits: number
  netEmissions: number
  lastUpdate: number
}

interface EmissionsTrackerProps {
  emissionsData: EmissionsData
  onUpdateEmissions: (data: EmissionsData) => void
}

export function EmissionsTracker({ emissionsData, onUpdateEmissions }: EmissionsTrackerProps) {
  const [isUpdating, setIsUpdating] = useState(false)
  const [newEmissions, setNewEmissions] = useState('')
  const [newOffsets, setNewOffsets] = useState('')

  const handleUpdateEmissions = async () => {
    if (!newEmissions || !newOffsets) return
    
    setIsUpdating(true)
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    const updatedData = {
      totalEmissions: parseFloat(newEmissions),
      offsetCredits: parseFloat(newOffsets),
      netEmissions: parseFloat(newEmissions) - parseFloat(newOffsets),
      lastUpdate: Date.now()
    }
    
    onUpdateEmissions(updatedData)
    setNewEmissions('')
    setNewOffsets('')
    setIsUpdating(false)
  }

  const getEmissionsStatus = (netEmissions: number) => {
    if (netEmissions <= 0) return { status: 'Carbon Negative', color: 'bg-green-100 text-green-800' }
    if (netEmissions < 100) return { status: 'Low Emissions', color: 'bg-yellow-100 text-yellow-800' }
    return { status: 'High Emissions', color: 'bg-red-100 text-red-800' }
  }

  const emissionsStatus = getEmissionsStatus(emissionsData.netEmissions)

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Emissions Tracker</h2>
        <p className="text-gray-600">Track and manage your carbon emissions and offset credits</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Current Status */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Activity className="w-5 h-5" />
              <span>Current Emissions Status</span>
            </CardTitle>
            <CardDescription>
              Your carbon footprint and offset tracking
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-3 gap-4">
              <div className="text-center p-4 bg-red-50 rounded-lg">
                <p className="text-sm text-gray-600 mb-1">Total Emissions</p>
                <p className="text-2xl font-bold text-red-600">
                  {emissionsData.totalEmissions.toFixed(1)}t
                </p>
                <p className="text-xs text-gray-500">CO₂</p>
              </div>
              
              <div className="text-center p-4 bg-green-50 rounded-lg">
                <p className="text-sm text-gray-600 mb-1">Offset Credits</p>
                <p className="text-2xl font-bold text-green-600">
                  {emissionsData.offsetCredits.toFixed(1)}t
                </p>
                <p className="text-xs text-gray-500">CO₂</p>
              </div>
              
              <div className="text-center p-4 bg-blue-50 rounded-lg">
                <p className="text-sm text-gray-600 mb-1">Net Emissions</p>
                <p className="text-2xl font-bold text-blue-600">
                  {emissionsData.netEmissions.toFixed(1)}t
                </p>
                <p className="text-xs text-gray-500">CO₂</p>
              </div>
            </div>

            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center space-x-2">
                <Badge className={emissionsStatus.color}>
                  {emissionsStatus.status}
                </Badge>
                <span className="text-sm text-gray-600">
                  {emissionsData.netEmissions > 0 ? 'Remaining emissions to offset' : 'Carbon negative achieved!'}
                </span>
              </div>
              <div className="flex items-center space-x-1 text-sm text-gray-500">
                <TrendingDown className="w-4 h-4" />
                <span>
                  {((emissionsData.offsetCredits / emissionsData.totalEmissions) * 100).toFixed(1)}% offset
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Update Form */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Plus className="w-5 h-5" />
              <span>Update Data</span>
            </CardTitle>
            <CardDescription>
              Add new emissions or offset credits
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Total Emissions (tons CO₂)
              </label>
              <input
                type="number"
                step="0.1"
                value={newEmissions}
                onChange={(e) => setNewEmissions(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="Enter total emissions"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Offset Credits (tons CO₂)
              </label>
              <input
                type="number"
                step="0.1"
                value={newOffsets}
                onChange={(e) => setNewOffsets(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="Enter offset credits"
              />
            </div>
            
            <Button 
              onClick={handleUpdateEmissions}
              disabled={isUpdating || !newEmissions || !newOffsets}
              className="w-full"
            >
              {isUpdating ? 'Updating...' : 'Update Emissions'}
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
          <CardDescription>
            Common emissions management tasks
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Button variant="outline" className="h-20 flex flex-col items-center justify-center space-y-2">
              <Leaf className="w-6 h-6 text-green-600" />
              <span>Purchase Offsets</span>
            </Button>
            
            <Button variant="outline" className="h-20 flex flex-col items-center justify-center space-y-2">
              <Activity className="w-6 h-6 text-blue-600" />
              <span>Track Activity</span>
            </Button>
            
            <Button variant="outline" className="h-20 flex flex-col items-center justify-center space-y-2">
              <TrendingDown className="w-6 h-6 text-purple-600" />
              <span>View Reports</span>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
