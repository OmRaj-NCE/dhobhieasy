import React, { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'
import Layout from '../components/layout/Layout'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import ProtectedRoute from '../components/common/ProtectedRoute'
import { Check, Clock, Truck, Package, Sparkles, Home, AlertCircle } from 'lucide-react'

// Missing icon components
const Calendar = ({ className }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
  </svg>
)

const Sun = ({ className }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
  </svg>
)

const Hot = ({ className }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
)

const OrderTracking = () => {
  const { user, loading: authLoading } = useAuth()
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const [statusHistory, setStatusHistory] = useState([])

  // Get order ID from URL
  const orderId = new URLSearchParams(window.location.search).get('id')

  useEffect(() => {
    // Wait for auth to load
    if (authLoading) {
      return
    }

    // Check if user is logged in
    if (!user) {
      window.location.href = '/login'
      return
    }

    // Check if order ID exists
    if (!orderId) {
      alert('No order ID provided')
      window.location.href = '/dashboard'
      return
    }

    // Fetch the order
    fetchOrder()
  }, [authLoading, user, orderId])

  const fetchOrder = async () => {
    try {
      setLoading(true)
      
      console.log('🔍 Fetching order:', orderId)
      console.log('👤 User ID:', user?.id)
      
      // First, check if order exists with basic info
      const { data: orderCheck, error: checkError } = await supabase
        .from('orders')
        .select('*')
        .eq('id', orderId)
        .single()
      
      if (checkError) {
        console.error('❌ Order check error:', checkError)
        throw new Error(`Order not found: ${checkError.message}`)
      }
      
      console.log('📦 Order found:', orderCheck)
      
      // Check if order belongs to user
      if (orderCheck.user_id !== user.id) {
        alert('You do not have permission to view this order')
        window.location.href = '/dashboard'
        return
      }
      
      // Get address
      let addressData = null
      if (orderCheck.address_id) {
        const { data: address, error: addressError } = await supabase
          .from('addresses')
          .select('*')
          .eq('id', orderCheck.address_id)
          .single()
        
        if (!addressError) {
          addressData = address
        }
      }
      
      // Get order items with garment info
      const { data: itemsData, error: itemsError } = await supabase
        .from('order_items')
        .select(`
          *,
          garment:garments(*)
        `)
        .eq('order_id', orderId)
      
      if (itemsError) {
        console.warn('⚠️ Items fetch warning:', itemsError)
      }
      
      // Get status history
      const { data: historyData, error: historyError } = await supabase
        .from('order_status_history')
        .select('*')
        .eq('order_id', orderId)
        .order('created_at', { ascending: true })
      
      if (historyError) {
        console.warn('⚠️ History fetch warning:', historyError)
      }
      
      // Combine data
      const fullOrder = {
        ...orderCheck,
        address: addressData,
        order_items: itemsData || [],
        status_history: historyData || [],
      }
      
      console.log('✅ Full order assembled:', fullOrder)
      setOrder(fullOrder)
      setStatusHistory(historyData || [])
      
    } catch (error) {
      console.error('❌ Error fetching order:', error)
      alert(`Could not load order details: ${error.message}`)
      // Redirect back to dashboard after a moment
      setTimeout(() => {
        window.location.href = '/dashboard'
      }, 3000)
    } finally {
      setLoading(false)
    }
  }

  // Status configuration
  const statusConfig = {
    'pending': { label: 'Order Placed', icon: Clock, color: 'text-yellow-500', bg: 'bg-yellow-100' },
    'pickup_scheduled': { label: 'Pickup Scheduled', icon: Calendar, color: 'text-blue-500', bg: 'bg-blue-100' },
    'picked_up': { label: 'Picked Up', icon: Truck, color: 'text-indigo-500', bg: 'bg-indigo-100' },
    'processing': { label: 'Processing', icon: Package, color: 'text-purple-500', bg: 'bg-purple-100' },
    'washing': { label: 'Washing', icon: Sparkles, color: 'text-blue-400', bg: 'bg-blue-50' },
    'drying': { label: 'Drying', icon: Sun, color: 'text-yellow-600', bg: 'bg-yellow-50' },
    'ironing': { label: 'Ironing', icon: Hot, color: 'text-orange-500', bg: 'bg-orange-50' },
    'quality_check': { label: 'Quality Check', icon: Check, color: 'text-green-500', bg: 'bg-green-50' },
    'ready_for_delivery': { label: 'Ready for Delivery', icon: Package, color: 'text-teal-500', bg: 'bg-teal-50' },
    'out_for_delivery': { label: 'Out for Delivery', icon: Truck, color: 'text-blue-600', bg: 'bg-blue-100' },
    'delivered': { label: 'Delivered', icon: Home, color: 'text-green-600', bg: 'bg-green-100' },
    'cancelled': { label: 'Cancelled', icon: AlertCircle, color: 'text-red-500', bg: 'bg-red-100' },
  }

  // Get status steps (only show statuses up to current)
  const getStatusSteps = () => {
    const statusOrder = [
      'pending',
      'pickup_scheduled',
      'picked_up',
      'processing',
      'washing',
      'drying',
      'ironing',
      'quality_check',
      'ready_for_delivery',
      'out_for_delivery',
      'delivered'
    ]
    
    const currentIndex = statusOrder.indexOf(order?.status)
    const steps = statusOrder.slice(0, currentIndex + 1)
    
    return steps.map(status => ({
      status,
      ...statusConfig[status],
      isComplete: status !== order?.status,
      isCurrent: status === order?.status
    }))
  }

  // Show loading while auth is loading
  if (authLoading || loading) {
    return (
      <ProtectedRoute>
        <Layout>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
              <p className="mt-4 text-gray-600">Loading order details...</p>
            </div>
          </div>
        </Layout>
      </ProtectedRoute>
    )
  }

  if (!order) {
    return (
      <ProtectedRoute>
        <Layout>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <Card>
              <div className="text-center py-12">
                <p className="text-gray-600">Order not found</p>
                <Button onClick={() => window.location.href = '/dashboard'} className="mt-4">
                  Back to Dashboard
                </Button>
              </div>
            </Card>
          </div>
        </Layout>
      </ProtectedRoute>
    )
  }

  const steps = getStatusSteps()
  const currentStatus = statusConfig[order.status] || statusConfig.pending
  const CurrentIcon = currentStatus.icon

  return (
    <ProtectedRoute>
      <Layout>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Header */}
          <div className="flex justify-between items-center mb-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Order Tracking</h1>
              <p className="text-sm text-gray-500">Order #{order.order_number}</p>
            </div>
            <Button variant="outline" onClick={() => window.location.href = '/dashboard'}>
              ← Back
            </Button>
          </div>

          {/* Status Card */}
          <Card className="mb-6">
            <div className="flex items-center space-x-4">
              <div className={`p-3 rounded-full ${currentStatus.bg}`}>
                <CurrentIcon className={`w-6 h-6 ${currentStatus.color}`} />
              </div>
              <div>
                <p className="text-sm text-gray-500">Current Status</p>
                <p className="text-xl font-bold text-gray-900">{currentStatus.label}</p>
                <p className="text-sm text-gray-500">
                  Last updated: {new Date(order.updated_at).toLocaleString()}
                </p>
              </div>
            </div>
          </Card>

          {/* Timeline */}
          <Card className="mb-6">
            <h2 className="font-bold text-gray-900 mb-6">Order Progress</h2>
            <div className="relative">
              {/* Vertical line */}
              <div className="absolute left-5 top-0 bottom-0 w-0.5 bg-gray-200"></div>
              
              {steps.map((step, index) => {
                const StepIcon = step.icon
                return (
                  <div key={step.status} className="relative flex items-start mb-8 last:mb-0">
                    {/* Timeline dot */}
                    <div className="absolute left-0 mt-1">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                        step.isCurrent ? 'bg-blue-600 text-white' :
                        step.isComplete ? 'bg-green-500 text-white' :
                        'bg-gray-200 text-gray-400'
                      }`}>
                        {step.isComplete ? (
                          <Check className="w-5 h-5" />
                        ) : (
                          <StepIcon className="w-5 h-5" />
                        )}
                      </div>
                    </div>
                    
                    {/* Content */}
                    <div className="ml-16">
                      <h3 className={`font-semibold ${
                        step.isCurrent ? 'text-blue-600' :
                        step.isComplete ? 'text-gray-900' :
                        'text-gray-400'
                      }`}>
                        {step.label}
                      </h3>
                      {step.isCurrent && (
                        <p className="text-sm text-blue-600">In progress</p>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </Card>

          {/* Order Details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <h3 className="font-bold text-gray-900 mb-3">📦 Order Items</h3>
              <div className="space-y-2">
                {order.order_items && order.order_items.length > 0 ? (
                  order.order_items.map((item) => (
                    <div key={item.id} className="flex justify-between items-center py-2 border-b border-gray-100 last:border-0">
                      <div>
                        <p className="font-medium">
                          {item.garment?.icon || '👔'} {item.garment?.name || 'Item'}
                        </p>
                        <p className="text-sm text-gray-500">×{item.quantity}</p>
                      </div>
                      <p className="font-semibold">₹{item.total_price}</p>
                    </div>
                  ))
                ) : (
                  <p className="text-gray-500 text-sm">No items found</p>
                )}
                <div className="pt-2 mt-2 border-t border-gray-200">
                  <div className="flex justify-between text-gray-600">
                    <span>Subtotal</span>
                    <span>₹{order.subtotal || 0}</span>
                  </div>
                  <div className="flex justify-between text-gray-600">
                    <span>Delivery</span>
                    <span>₹{order.delivery_fee || 0}</span>
                  </div>
                  {order.express_fee > 0 && (
                    <div className="flex justify-between text-gray-600">
                      <span>Express Fee</span>
                      <span>₹{order.express_fee}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-xl font-bold pt-2 border-t border-gray-200">
                    <span>Total</span>
                    <span className="text-blue-600">₹{order.total || 0}</span>
                  </div>
                </div>
              </div>
            </Card>

            <div className="space-y-6">
              <Card>
                <h3 className="font-bold text-gray-900 mb-3">📍 Delivery Address</h3>
                {order.address ? (
                  <div className="space-y-1 text-sm">
                    <p className="font-medium">{order.address.full_name}</p>
                    <p>{order.address.address_line}</p>
                    {order.address.landmark && <p>📍 {order.address.landmark}</p>}
                    <p>{order.address.city}, {order.address.state}</p>
                    <p>Pincode: {order.address.pincode}</p>
                    <p>📞 {order.address.phone}</p>
                  </div>
                ) : (
                  <p className="text-gray-500 text-sm">Address not available</p>
                )}
              </Card>

              <Card>
                <h3 className="font-bold text-gray-900 mb-3">📅 Pickup Details</h3>
                <div className="space-y-1 text-sm">
                  <p><span className="font-medium">Date:</span> {order.pickup_date ? new Date(order.pickup_date).toLocaleDateString() : 'Not set'}</p>
                  <p><span className="font-medium">Time:</span> {order.pickup_time || 'Not set'}</p>
                  <p><span className="font-medium">Payment:</span> {order.payment_method === 'cod' ? 'Cash on Delivery' : order.payment_method}</p>
                  <p><span className="font-medium">Status:</span> {order.payment_status}</p>
                </div>
              </Card>

              {order.status !== 'delivered' && order.status !== 'cancelled' && (
                <Button 
                  variant="outline" 
                  onClick={() => alert('Support will contact you shortly')}
                  fullWidth
                >
                  Need Help? Contact Support
                </Button>
              )}
            </div>
          </div>
        </div>
      </Layout>
    </ProtectedRoute>
  )
}

export default OrderTracking