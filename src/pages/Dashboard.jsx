import React, { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'
import { getOrders } from '../lib/database'
import Layout from '../components/layout/Layout'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import ProtectedRoute from '../components/common/ProtectedRoute'
import { Package, Clock, CheckCircle, AlertCircle } from 'lucide-react'

const Dashboard = () => {
  const { user, profile, signOut } = useAuth()
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({
    active: 0,
    completed: 0,
    total: 0,
  })

  // Check if user is admin
  const isAdmin = profile?.is_admin === true

  useEffect(() => {
    if (user) {
      fetchOrders()
    }
  }, [user])

  const fetchOrders = async () => {
    try {
      console.log('📊 Fetching orders for user:', user.id)
      
      // Try direct query first
      const { data: directOrders, error: directError } = await supabase
        .from('orders')
        .select(`
          *,
          address:addresses(*)
        `)
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })

      if (directError) {
        console.error('❌ Direct query error:', directError)
        throw directError
      }

      console.log('📊 Direct orders found:', directOrders?.length || 0)

      // Now fetch with order items
      const { data, error } = await supabase
        .from('orders')
        .select(`
          *,
          address:addresses(*),
          order_items:order_items(
            *,
            garment:garments(*),
            service:services(*)
          )
        `)
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })

      if (error) {
        console.error('❌ Orders query error:', error)
        throw error
      }

      console.log('📊 Orders with items found:', data?.length || 0)
      
      setOrders(data || [])
      
      // Calculate stats
      const active = data?.filter(o => !['delivered', 'cancelled'].includes(o.status)) || []
      const completed = data?.filter(o => ['delivered'].includes(o.status)) || []
      
      setStats({
        active: active.length,
        completed: completed.length,
        total: data?.length || 0,
      })
    } catch (error) {
      console.error('❌ Error fetching orders:', error)
      // Try one more time with simpler query
      try {
        const { data: simpleOrders } = await supabase
          .from('orders')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })
        
        if (simpleOrders) {
          console.log('📊 Simple orders found:', simpleOrders.length)
          setOrders(simpleOrders)
          setStats({
            active: simpleOrders.filter(o => !['delivered', 'cancelled'].includes(o.status)).length,
            completed: simpleOrders.filter(o => ['delivered'].includes(o.status)).length,
            total: simpleOrders.length,
          })
        }
      } catch (secondError) {
        console.error('❌ Second attempt also failed:', secondError)
      }
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = async () => {
    await signOut()
    window.location.href = '/'
  }

  const getStatusBadge = (status) => {
    const badges = {
      'pending': { label: 'Pending', color: 'bg-yellow-100 text-yellow-800' },
      'pickup_scheduled': { label: 'Pickup Scheduled', color: 'bg-blue-100 text-blue-800' },
      'picked_up': { label: 'Picked Up', color: 'bg-indigo-100 text-indigo-800' },
      'processing': { label: 'Processing', color: 'bg-purple-100 text-purple-800' },
      'washing': { label: 'Washing', color: 'bg-blue-50 text-blue-700' },
      'drying': { label: 'Drying', color: 'bg-yellow-50 text-yellow-700' },
      'ironing': { label: 'Ironing', color: 'bg-orange-50 text-orange-700' },
      'quality_check': { label: 'Quality Check', color: 'bg-green-50 text-green-700' },
      'ready_for_delivery': { label: 'Ready for Delivery', color: 'bg-teal-100 text-teal-800' },
      'out_for_delivery': { label: 'Out for Delivery', color: 'bg-blue-100 text-blue-800' },
      'delivered': { label: 'Delivered ✅', color: 'bg-green-100 text-green-800' },
      'cancelled': { label: 'Cancelled', color: 'bg-red-100 text-red-800' },
    }
    return badges[status] || { label: status, color: 'bg-gray-100 text-gray-800' }
  }

  const getStatusIcon = (status) => {
    if (['delivered'].includes(status)) return CheckCircle
    if (['cancelled'].includes(status)) return AlertCircle
    if (['pending', 'pickup_scheduled', 'picked_up'].includes(status)) return Clock
    return Package
  }

  return (
    <ProtectedRoute>
      <Layout>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Header */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Welcome back, {profile?.full_name || user?.user_metadata?.full_name || 'User'}! 👋
              </h1>
              <p className="text-gray-600 mt-1">Your laundry dashboard</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button onClick={() => window.location.href = '/services'}>
                🧺 New Order
              </Button>
              {isAdmin && (
                <Button 
                  variant="outline" 
                  onClick={() => window.location.href = '/admin'}
                >
                  Admin Panel
                </Button>
              )}
              <Button variant="outline" onClick={handleLogout}>
                Logout
              </Button>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
            <Card>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Active Orders</p>
                  <p className="text-2xl font-bold text-blue-600">{stats.active}</p>
                </div>
                <Clock className="text-blue-600" size={32} />
              </div>
            </Card>
            <Card>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Completed</p>
                  <p className="text-2xl font-bold text-green-600">{stats.completed}</p>
                </div>
                <CheckCircle className="text-green-600" size={32} />
              </div>
            </Card>
            <Card>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Total Orders</p>
                  <p className="text-2xl font-bold text-purple-600">{stats.total}</p>
                </div>
                <Package className="text-purple-600" size={32} />
              </div>
            </Card>
          </div>

          {/* Orders List */}
          <h2 className="text-xl font-bold text-gray-900 mb-4">Your Orders</h2>
          
          {loading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
              <p className="mt-2 text-gray-600">Loading orders...</p>
            </div>
          ) : orders.length === 0 ? (
            <Card>
              <div className="text-center py-12">
                <div className="text-6xl mb-4">🧺</div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">No Orders Yet</h3>
                <p className="text-gray-600 mb-4">Time to get your laundry done!</p>
                <Button onClick={() => window.location.href = '/services'}>
                  Start Your First Order
                </Button>
              </div>
            </Card>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => {
                const StatusIcon = getStatusIcon(order.status)
                const statusBadge = getStatusBadge(order.status)
                const totalItems = order.order_items?.reduce((sum, item) => sum + item.quantity, 0) || 0
                
                return (
                  <Card key={order.id} hover>
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3">
                          <StatusIcon className="text-gray-400" size={20} />
                          <span className="font-semibold text-gray-900">
                            Order #{order.order_number}
                          </span>
                          <span className={`text-xs px-2 py-1 rounded-full ${statusBadge.color}`}>
                            {statusBadge.label}
                          </span>
                        </div>
                        <div className="mt-2 flex flex-wrap gap-4 text-sm text-gray-600">
                          <span>📅 {new Date(order.pickup_date).toLocaleDateString()}</span>
                          <span>⏰ {order.pickup_time}</span>
                          <span>📦 {totalItems} items</span>
                          <span>💰 ₹{order.total}</span>
                        </div>
                      </div>
                      <div className="flex gap-2 w-full sm:w-auto">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => window.location.href = `/tracking?id=${order.id}`}
                          className="flex-1 sm:flex-none"
                        >
                          Track
                        </Button>
                        {order.status !== 'delivered' && order.status !== 'cancelled' && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => alert('Contact support to cancel this order')}
                            className="flex-1 sm:flex-none text-red-600 border-red-600 hover:bg-red-50"
                          >
                            Cancel
                          </Button>
                        )}
                      </div>
                    </div>
                  </Card>
                )
              })}
            </div>
          )}

          {/* Profile Section */}
          <div className="mt-8">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Your Profile</h2>
            <Card>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p><span className="font-semibold">Name:</span> {profile?.full_name || user?.user_metadata?.full_name || 'Not set'}</p>
                  <p><span className="font-semibold">Email:</span> {user?.email}</p>
                  <p><span className="font-semibold">Phone:</span> {profile?.phone || user?.user_metadata?.phone || 'Not set'}</p>
                </div>
                <div>
                  <p><span className="font-semibold">Account Type:</span> {isAdmin ? 'Admin' : 'Customer'}</p>
                  {isAdmin && (
                    <p className="text-green-600 font-semibold">✅ Admin privileges active</p>
                  )}
                  <p><span className="font-semibold">Member Since:</span> {new Date(user?.created_at).toLocaleDateString()}</p>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </Layout>
    </ProtectedRoute>
  )
}

export default Dashboard