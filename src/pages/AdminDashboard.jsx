import React, { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'
import Layout from '../components/layout/Layout'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import ProtectedRoute from '../components/common/ProtectedRoute'

const AdminDashboard = () => {
  const { user, profile } = useAuth()
  const [stats, setStats] = useState({
    totalOrders: 0,
    pendingOrders: 0,
    totalRevenue: 0,
    totalCustomers: 0,
  })
  const [loading, setLoading] = useState(true)
  
  // Check if user is admin using profile
  const isAdmin = profile?.is_admin === true

  useEffect(() => {
    if (user) {
      if (isAdmin) {
        fetchStats()
      } else {
        // Not admin, redirect to customer dashboard
        window.location.href = '/dashboard'
      }
    }
  }, [user, isAdmin])

  const fetchStats = async () => {
    try {
      // Get total orders
      const { count: totalOrders } = await supabase
        .from('orders')
        .select('*', { count: 'exact', head: true })

      // Get pending orders
      const { count: pendingOrders } = await supabase
        .from('orders')
        .select('*', { count: 'exact', head: true })
        .in('status', ['pending', 'pickup_scheduled', 'picked_up'])

      // Get total revenue (sum of all order totals)
      const { data: revenueData } = await supabase
        .from('orders')
        .select('total')
        .eq('payment_status', 'paid')

      const totalRevenue = revenueData?.reduce((sum, order) => sum + (order.total || 0), 0) || 0

      // Get total customers
      const { count: totalCustomers } = await supabase
        .from('profiles')
        .select('*', { count: 'exact', head: true })
        .eq('is_admin', false)

      setStats({
        totalOrders: totalOrders || 0,
        pendingOrders: pendingOrders || 0,
        totalRevenue,
        totalCustomers: totalCustomers || 0,
      })
    } catch (error) {
      console.error('Error fetching stats:', error)
    } finally {
      setLoading(false)
    }
  }

  // If not admin, show loading while redirecting
  if (!isAdmin && user) {
    return (
      <ProtectedRoute>
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Redirecting...</p>
          </div>
        </div>
      </ProtectedRoute>
    )
  }

  const statCards = [
    { label: 'Total Orders', value: stats.totalOrders, icon: '📦', color: 'blue' },
    { label: 'Pending Orders', value: stats.pendingOrders, icon: '⏳', color: 'yellow' },
    { label: 'Revenue', value: `₹${stats.totalRevenue}`, icon: '💰', color: 'green' },
    { label: 'Customers', value: stats.totalCustomers, icon: '👤', color: 'purple' },
  ]

  return (
    <ProtectedRoute>
      <Layout>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Admin Dashboard
              </h1>
              <p className="text-gray-600">Manage your laundry business</p>
              {isAdmin && (
                <span className="inline-block mt-2 bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full">
                  ✅ Admin Access
                </span>
              )}
            </div>
            <div className="flex space-x-4">
              <Button variant="outline" onClick={() => window.location.href = '/dashboard'}>
                View Customer Dashboard
              </Button>
            </div>
          </div>

          {loading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
              <p className="mt-4 text-gray-600">Loading stats...</p>
            </div>
          ) : (
            <>
              {/* Stats Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                {statCards.map((stat) => (
                  <Card key={stat.label}>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-gray-600">{stat.label}</p>
                        <p className="text-2xl font-bold text-gray-900 mt-1">{stat.value}</p>
                      </div>
                      <div className="text-4xl">{stat.icon}</div>
                    </div>
                  </Card>
                ))}
              </div>

              {/* Quick Actions */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <Card>
                  <h3 className="font-semibold text-gray-900 mb-2">📋 Orders</h3>
                  <p className="text-sm text-gray-600 mb-4">Manage all orders</p>
                  <Button fullWidth>View Orders</Button>
                </Card>

                <Card>
                  <h3 className="font-semibold text-gray-900 mb-2">👥 Customers</h3>
                  <p className="text-sm text-gray-600 mb-4">Manage customers</p>
                  <Button fullWidth>View Customers</Button>
                </Card>

                <Card>
                  <h3 className="font-semibold text-gray-900 mb-2">⚙️ Settings</h3>
                  <p className="text-sm text-gray-600 mb-4">Pricing & configuration</p>
                  <Button fullWidth>Manage Settings</Button>
                </Card>
              </div>

              {/* Recent Orders Placeholder */}
              <Card>
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-xl font-bold text-gray-900">Recent Orders</h2>
                  <Button variant="outline" size="sm">View All</Button>
                </div>
                <p className="text-gray-500 text-center py-8">
                  No orders yet. Your first customer is coming soon! 🎉
                </p>
              </Card>
            </>
          )}
        </div>
      </Layout>
    </ProtectedRoute>
  )
}

export default AdminDashboard