import React, { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'
import { getAddresses, addAddress, getPickupSlots } from '../lib/database'
import Layout from '../components/layout/Layout'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import Input from '../components/ui/Input'
import ProtectedRoute from '../components/common/ProtectedRoute'
import { sendOrderEmail } from '../services/emailService'

const Checkout = () => {
  const { user, profile } = useAuth()
  const [laundryBag, setLaundryBag] = useState([])
  const [selectedService, setSelectedService] = useState('')
  const [addresses, setAddresses] = useState([])
  const [selectedAddress, setSelectedAddress] = useState(null)
  const [pickupSlots, setPickupSlots] = useState([])
  const [selectedSlot, setSelectedSlot] = useState('')
  const [pickupDate, setPickupDate] = useState('')
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(true)
  const [placingOrder, setPlacingOrder] = useState(false)
  const [showAddressForm, setShowAddressForm] = useState(false)
  const [orderSuccess, setOrderSuccess] = useState(false)
  const [orderNumber, setOrderNumber] = useState('')
  const [dataLoaded, setDataLoaded] = useState(false)

  // Address form state
  const [newAddress, setNewAddress] = useState({
    label: 'Home',
    full_name: '',
    phone: '',
    address_line: '',
    landmark: '',
    city: 'Bihar Sharif',
    state: 'Bihar',
    pincode: '',
  })

  // Calculate totals
  const subtotal = laundryBag.reduce((sum, item) => sum + (item.quantity * item.pricePerItem), 0)
  const deliveryFee = 25
  const expressFee = selectedService === 'express' ? 50 : 0
  const total = subtotal + deliveryFee + expressFee

  // Load laundry bag from session storage
  useEffect(() => {
    const savedBag = sessionStorage.getItem('laundryBag')
    const savedService = sessionStorage.getItem('selectedService')
    
    if (savedBag) {
      setLaundryBag(JSON.parse(savedBag))
    } else {
      // Redirect back to services if no bag
      window.location.href = '/services'
      return
    }
    
    if (savedService) {
      setSelectedService(savedService)
    }

    // Set default pickup date (tomorrow)
    const tomorrow = new Date()
    tomorrow.setDate(tomorrow.getDate() + 1)
    setPickupDate(tomorrow.toISOString().split('T')[0])
  }, [])

  // Fetch data only when user is available
  useEffect(() => {
    if (user && !dataLoaded) {
      fetchData()
    }
  }, [user])

  const fetchData = async () => {
    try {
      setLoading(true)
      console.log('📊 Fetching data for user:', user.id)
      
      // Fetch addresses
      const { data: addressesData } = await getAddresses(user.id)
      if (addressesData) {
        setAddresses(addressesData)
        const defaultAddr = addressesData.find(addr => addr.is_default)
        if (defaultAddr) setSelectedAddress(defaultAddr)
      }

      // Fetch pickup slots
      const { data: slotsData } = await getPickupSlots()
      if (slotsData) {
        setPickupSlots(slotsData)
      }
      
      setDataLoaded(true)
    } catch (error) {
      console.error('Error fetching data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleAddAddress = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      const addressData = {
        user_id: user.id,
        ...newAddress,
        is_default: addresses.length === 0, // First address is default
      }

      const { data, error } = await addAddress(addressData)
      if (!error && data) {
        setAddresses([...addresses, data[0]])
        setSelectedAddress(data[0])
        setShowAddressForm(false)
        setNewAddress({
          label: 'Home',
          full_name: '',
          phone: '',
          address_line: '',
          landmark: '',
          city: 'Bihar Sharif',
          state: 'Bihar',
          pincode: '',
        })
      } else {
        alert('Error adding address: ' + (error?.message || 'Unknown error'))
      }
    } catch (error) {
      console.error('Error adding address:', error)
      alert('Failed to add address. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const placeOrder = async () => {
    if (!selectedAddress) {
      alert('Please select a delivery address')
      return
    }
    if (!pickupDate) {
      alert('Please select a pickup date')
      return
    }
    if (!selectedSlot) {
      alert('Please select a pickup time slot')
      return
    }

    setPlacingOrder(true)

    try {
      console.log('📦 Starting order placement...')
      console.log('User ID:', user?.id)
      console.log('Selected Address:', selectedAddress)
      console.log('Laundry Bag:', laundryBag)

      // Get the actual service ID from the database
      const { data: serviceData, error: serviceError } = await supabase
        .from('services')
        .select('id')
        .eq('name', 'Wash + Iron')
        .single()

      if (serviceError) {
        console.error('❌ Service lookup error:', serviceError)
        throw new Error(`Service lookup failed: ${serviceError.message}`)
      }

      if (!serviceData) {
        throw new Error('Service not found in database')
      }

      const serviceId = serviceData.id
      console.log('✅ Found service ID:', serviceId)

      // Generate order number
      const date = new Date()
      const orderNumber = `LDR-${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}${String(date.getDate()).padStart(2, '0')}-${String(Math.floor(Math.random() * 1000)).padStart(3, '0')}`

      // Calculate total items
      const totalItems = laundryBag.reduce((sum, item) => sum + item.quantity, 0)

      // Create order
      const orderData = {
        order_number: orderNumber,
        user_id: user.id,
        address_id: selectedAddress.id,
        status: 'pending',
        total_items: totalItems,
        subtotal: subtotal,
        delivery_fee: deliveryFee,
        express_fee: expressFee,
        discount: 0,
        total: total,
        payment_method: 'cod',
        payment_status: 'pending',
        pickup_date: pickupDate,
        pickup_time: selectedSlot,
        is_express: selectedService === 'express',
        special_instructions: '',
      }

      console.log('📝 Order Data:', orderData)

      // Try to create order with error handling
      let orderResult
      try {
        orderResult = await supabase
          .from('orders')
          .insert([orderData])
          .select()
        
        if (orderResult.error) {
          console.error('❌ Order creation error:', orderResult.error)
          throw new Error(`Order creation failed: ${orderResult.error.message}`)
        }
      } catch (err) {
        console.error('❌ Order creation exception:', err)
        throw new Error(`Order creation failed: ${err.message}`)
      }

      const order = orderResult.data
      if (!order || order.length === 0) {
        throw new Error('No order data returned')
      }

      const orderId = order[0].id
      console.log('✅ Order created with ID:', orderId)

      // Create order items with the correct service ID
      const orderItems = laundryBag.map(item => ({
        order_id: orderId,
        garment_id: item.id,
        service_id: serviceId, // Use the actual UUID from database
        quantity: item.quantity,
        price_per_item: item.pricePerItem,
        total_price: item.quantity * item.pricePerItem,
        notes: '',
      }))

      console.log('📝 Order Items:', orderItems)

      const { error: itemsError } = await supabase
        .from('order_items')
        .insert(orderItems)

      if (itemsError) {
        console.error('❌ Order items error:', itemsError)
        throw new Error(`Order items failed: ${itemsError.message}`)
      }

      console.log('✅ Order items created')

      // Send email notification (non-blocking)
      try {
        const emailData = {
          email: user.email,
          customer_name: profile?.full_name || user?.user_metadata?.full_name || 'Customer',
          order_number: orderNumber,
          order_id: orderId,
          status: 'pending',
          pickup_date: pickupDate,
          pickup_time: selectedSlot,
          total: total,
        }
        
        const emailResult = await sendOrderEmail(emailData)
        if (emailResult.success) {
          console.log('📧 Order confirmation email sent')
        } else {
          console.warn('⚠️ Email not sent:', emailResult.error)
        }
      } catch (emailError) {
        console.warn('⚠️ Email sending failed:', emailError)
        // Don't stop the order flow if email fails
      }

      // Create status history entry
      try {
        const { error: statusError } = await supabase
          .from('order_status_history')
          .insert([{
            order_id: orderId,
            status: 'pending',
            note: 'Order placed successfully',
          }])

        if (statusError) {
          console.error('❌ Status history error:', statusError)
          // Don't throw - order is already created
          console.warn('Status history creation failed but order was created')
        } else {
          console.log('✅ Status history created')
        }
      } catch (statusErr) {
        console.warn('Status history creation failed:', statusErr.message)
        // Continue - order is already created
      }

      // Clear laundry bag
      sessionStorage.removeItem('laundryBag')
      sessionStorage.removeItem('selectedService')

      // Show success
      setOrderNumber(orderNumber)
      setOrderSuccess(true)

      console.log('🎉 Order placement complete!')

    } catch (error) {
      console.error('❌ Error placing order:', error)
      alert(`Failed to place order: ${error.message}`)
    } finally {
      setPlacingOrder(false)
    }
  }

  // Show loading while waiting for user
  if (!user) {
    return (
      <ProtectedRoute>
        <Layout>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
              <p className="mt-4 text-gray-600">Loading your account...</p>
            </div>
          </div>
        </Layout>
      </ProtectedRoute>
    )
  }

  if (loading) {
    return (
      <ProtectedRoute>
        <Layout>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
              <p className="mt-4 text-gray-600">Loading checkout...</p>
            </div>
          </div>
        </Layout>
      </ProtectedRoute>
    )
  }

  if (orderSuccess) {
    return (
      <ProtectedRoute>
        <Layout>
          <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <Card>
              <div className="text-center py-8">
                <div className="text-6xl mb-4">🎉</div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">Order Placed Successfully!</h2>
                <p className="text-gray-600 mb-4">Your laundry will be picked up soon.</p>
                <div className="bg-blue-50 rounded-lg p-4 mb-6">
                  <p className="text-sm text-gray-600">Order Number</p>
                  <p className="text-xl font-bold text-blue-600">{orderNumber}</p>
                </div>
                <div className="space-y-2 text-left text-sm text-gray-600">
                  <p>📅 Pickup Date: {new Date(pickupDate).toLocaleDateString()}</p>
                  <p>⏰ Time Slot: {selectedSlot}</p>
                  <p>📦 Total Items: {laundryBag.reduce((sum, item) => sum + item.quantity, 0)}</p>
                  <p>💰 Total: ₹{total}</p>
                  <p>💳 Payment: Cash on Delivery</p>
                </div>
                <div className="mt-6 space-y-3">
                  <Button 
                    onClick={() => window.location.href = '/dashboard'}
                    fullWidth
                  >
                    Go to Dashboard
                  </Button>
                  <Button 
                    variant="outline" 
                    onClick={() => window.location.href = '/services'}
                    fullWidth
                  >
                    Order More Laundry
                  </Button>
                </div>
              </div>
            </Card>
          </div>
        </Layout>
      </ProtectedRoute>
    )
  }

  return (
    <ProtectedRoute>
      <Layout>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-8">Checkout</h1>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Checkout Form */}
            <div className="lg:col-span-2 space-y-6">
              {/* Step 1: Address */}
              <Card>
                <h2 className="text-xl font-bold text-gray-900 mb-4">📌 Delivery Address</h2>
                
                {addresses.length > 0 && !showAddressForm ? (
                  <div>
                    <div className="space-y-2 mb-4">
                      {addresses.map((addr) => (
                        <label key={addr.id} className="flex items-start space-x-3 p-3 border rounded-lg hover:bg-gray-50 cursor-pointer">
                          <input
                            type="radio"
                            name="address"
                            checked={selectedAddress?.id === addr.id}
                            onChange={() => setSelectedAddress(addr)}
                            className="mt-1"
                          />
                          <div>
                            <p className="font-semibold">{addr.label}</p>
                            <p className="text-sm text-gray-600">{addr.full_name}</p>
                            <p className="text-sm text-gray-600">{addr.address_line}</p>
                            <p className="text-sm text-gray-600">{addr.landmark && `📍 ${addr.landmark}`}</p>
                            <p className="text-sm text-gray-600">{addr.city}, {addr.state} - {addr.pincode}</p>
                            <p className="text-sm text-gray-600">📞 {addr.phone}</p>
                          </div>
                        </label>
                      ))}
                    </div>
                    <Button variant="outline" onClick={() => setShowAddressForm(true)}>
                      + Add New Address
                    </Button>
                  </div>
                ) : (
                  <form onSubmit={handleAddAddress} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <Input
                        label="Address Label"
                        value={newAddress.label}
                        onChange={(e) => setNewAddress({...newAddress, label: e.target.value})}
                        placeholder="Home/Hostel/PG"
                        required
                      />
                      <Input
                        label="Full Name"
                        value={newAddress.full_name}
                        onChange={(e) => setNewAddress({...newAddress, full_name: e.target.value})}
                        placeholder="Your full name"
                        required
                      />
                    </div>
                    <Input
                      label="Phone Number"
                      type="tel"
                      value={newAddress.phone}
                      onChange={(e) => setNewAddress({...newAddress, phone: e.target.value})}
                      placeholder="+91 9876543210"
                      required
                    />
                    <Input
                      label="Address Line"
                      value={newAddress.address_line}
                      onChange={(e) => setNewAddress({...newAddress, address_line: e.target.value})}
                      placeholder="House number, street, hostel name"
                      required
                    />
                    <Input
                      label="Landmark"
                      value={newAddress.landmark}
                      onChange={(e) => setNewAddress({...newAddress, landmark: e.target.value})}
                      placeholder="Near college gate, opposite shop, etc."
                    />
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <Input
                        label="City"
                        value={newAddress.city}
                        onChange={(e) => setNewAddress({...newAddress, city: e.target.value})}
                        placeholder="Bihar Sharif"
                        required
                      />
                      <Input
                        label="Pincode"
                        value={newAddress.pincode}
                        onChange={(e) => setNewAddress({...newAddress, pincode: e.target.value})}
                        placeholder="803108"
                        required
                      />
                    </div>
                    <div className="flex space-x-4">
                      <Button type="submit" disabled={loading}>Save Address</Button>
                      <Button type="button" variant="outline" onClick={() => setShowAddressForm(false)}>
                        Cancel
                      </Button>
                    </div>
                  </form>
                )}
              </Card>

              {/* Step 2: Pickup Schedule */}
              <Card>
                <h2 className="text-xl font-bold text-gray-900 mb-4">📅 Schedule Pickup</h2>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Pickup Date</label>
                    <input
                      type="date"
                      value={pickupDate}
                      onChange={(e) => setPickupDate(e.target.value)}
                      min={new Date().toISOString().split('T')[0]}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Pickup Time</label>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {pickupSlots.map((slot) => (
                        <button
                          key={slot.id}
                          onClick={() => setSelectedSlot(slot.time_slot)}
                          className={`p-2 rounded-lg border text-sm transition-colors ${
                            selectedSlot === slot.time_slot
                              ? 'border-blue-600 bg-blue-50 text-blue-600 font-semibold'
                              : 'border-gray-200 hover:border-blue-300'
                          }`}
                        >
                          {slot.time_slot}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </Card>

              {/* Step 3: Order Summary */}
              <Card>
                <h2 className="text-xl font-bold text-gray-900 mb-4">🧺 Order Summary</h2>
                <div className="space-y-2">
                  {laundryBag.map((item) => (
                    <div key={item.id} className="flex justify-between items-center py-2 border-b border-gray-100">
                      <div>
                        <p className="font-medium">{item.icon} {item.name}</p>
                        <p className="text-sm text-gray-500">×{item.quantity}</p>
                      </div>
                      <p className="font-semibold">₹{item.quantity * item.pricePerItem}</p>
                    </div>
                  ))}
                </div>
                <div className="mt-4 space-y-2 pt-4 border-t border-gray-200">
                  <div className="flex justify-between text-gray-600">
                    <span>Subtotal</span>
                    <span>₹{subtotal}</span>
                  </div>
                  <div className="flex justify-between text-gray-600">
                    <span>Delivery Fee</span>
                    <span>₹{deliveryFee}</span>
                  </div>
                  {expressFee > 0 && (
                    <div className="flex justify-between text-gray-600">
                      <span>Express Fee</span>
                      <span>₹{expressFee}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-xl font-bold pt-2 border-t border-gray-200">
                    <span>Total</span>
                    <span className="text-blue-600">₹{total}</span>
                  </div>
                </div>
              </Card>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              <Card className="sticky top-24">
                <h3 className="font-bold text-gray-900 mb-4">💳 Payment</h3>
                <div className="space-y-3">
                  <div className="p-3 border-2 border-blue-600 rounded-lg bg-blue-50">
                    <label className="flex items-center space-x-3">
                      <input type="radio" checked readOnly />
                      <span className="font-semibold">Cash on Delivery</span>
                    </label>
                    <p className="text-sm text-gray-600 ml-7">Pay when we deliver</p>
                  </div>
                  <p className="text-xs text-gray-500">Online payments coming soon!</p>
                </div>

                <div className="mt-6 space-y-3">
                  <Button
                    onClick={placeOrder}
                    disabled={placingOrder || !selectedAddress || !selectedSlot}
                    fullWidth
                    size="lg"
                  >
                    {placingOrder ? (
                      <span className="flex items-center justify-center">
                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                        Placing Order...
                      </span>
                    ) : (
                      `Place Order • ₹${total}`
                    )}
                  </Button>
                  <p className="text-xs text-gray-500 text-center">
                    By placing order, you agree to our terms and conditions
                  </p>
                </div>

                {(!selectedAddress || !selectedSlot) && (
                  <p className="text-sm text-red-500 mt-2">
                    Please select {!selectedAddress ? 'an address' : ''} 
                    {!selectedAddress && !selectedSlot ? ' and ' : ''}
                    {!selectedSlot ? 'a pickup time' : ''}
                  </p>
                )}
              </Card>

              {/* Need Help */}
              <Card>
                <h4 className="font-semibold text-gray-900 mb-2">Need Help?</h4>
                <p className="text-sm text-gray-600">
                  Call us: <span className="font-semibold">+91 98765 43210</span>
                </p>
                <p className="text-sm text-gray-600">
                  Email: <span className="font-semibold">support@dhobieasy.com</span>
                </p>
              </Card>
            </div>
          </div>
        </div>
      </Layout>
    </ProtectedRoute>
  )
}

export default Checkout