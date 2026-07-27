import React, { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'
import Layout from '../components/layout/Layout'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import { ShoppingBag, Plus, Minus } from 'lucide-react'

const Services = () => {
  const { user } = useAuth()
  const [garments, setGarments] = useState([])
  const [services, setServices] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedService, setSelectedService] = useState('wash-iron')
  const [quantities, setQuantities] = useState({})
  const [laundryBag, setLaundryBag] = useState([])
  const [totalPrice, setTotalPrice] = useState(0)
  const [showBag, setShowBag] = useState(false)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      // Fetch garments
      const { data: garmentsData } = await supabase
        .from('garments')
        .select('*')
        .eq('is_active', true)
        .order('name')

      // Fetch services
      const { data: servicesData } = await supabase
        .from('services')
        .select('*')
        .eq('is_active', true)

      if (garmentsData) setGarments(garmentsData)
      if (servicesData) setServices(servicesData)
    } catch (error) {
      console.error('Error fetching data:', error)
    } finally {
      setLoading(false)
    }
  }

  const getPrice = (garment) => {
    switch (selectedService) {
      case 'wash':
        return garment.base_price_wash || 0
      case 'iron':
        return garment.base_price_iron || 0
      case 'wash-iron':
        return garment.base_price_wash_iron || 0
      default:
        return 0
    }
  }

  const getServiceName = () => {
    const service = services.find(s => s.id === selectedService)
    return service?.name || 'Wash + Iron'
  }

  const getServiceIcon = () => {
    const service = services.find(s => s.id === selectedService)
    return service?.icon || '✨'
  }

  const updateQuantity = (garmentId, change) => {
    setQuantities(prev => {
      const current = prev[garmentId] || 0
      const newQuantity = Math.max(0, current + change)
      if (newQuantity === 0) {
        const { [garmentId]: _, ...rest } = prev
        return rest
      }
      return { ...prev, [garmentId]: newQuantity }
    })
  }

  const addToBag = (garment) => {
    const quantity = quantities[garment.id] || 0
    if (quantity === 0) return

    const pricePerItem = getPrice(garment)
    const existingItem = laundryBag.find(item => item.id === garment.id && item.service === selectedService)

    if (existingItem) {
      setLaundryBag(prev =>
        prev.map(item =>
          item.id === garment.id && item.service === selectedService
            ? { ...item, quantity: item.quantity + quantity }
            : item
        )
      )
    } else {
      setLaundryBag(prev => [
        ...prev,
        {
          ...garment,
          quantity,
          pricePerItem,
          service: selectedService,
          serviceName: getServiceName(),
          total: quantity * pricePerItem
        }
      ])
    }

    // Reset quantity for this garment
    setQuantities(prev => {
      const { [garment.id]: _, ...rest } = prev
      return rest
    })

    // Show bag notification
    setShowBag(true)
    setTimeout(() => setShowBag(false), 3000)
  }

  // Calculate total whenever laundry bag changes
  useEffect(() => {
    const total = laundryBag.reduce((sum, item) => sum + (item.quantity * item.pricePerItem), 0)
    setTotalPrice(total)
  }, [laundryBag])

  const removeFromBag = (itemId) => {
    setLaundryBag(prev => prev.filter(item => item.id !== itemId || item.service !== selectedService))
  }

  const updateBagQuantity = (itemId, change) => {
    setLaundryBag(prev =>
      prev.map(item => {
        if (item.id === itemId && item.service === selectedService) {
          const newQuantity = Math.max(0, item.quantity + change)
          if (newQuantity === 0) return null
          return { ...item, quantity: newQuantity, total: newQuantity * item.pricePerItem }
        }
        return item
      }).filter(Boolean)
    )
  }

  if (loading) {
    return (
      <Layout>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading services...</p>
          </div>
        </div>
      </Layout>
    )
  }

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Choose Your Laundry</h1>
          <p className="text-gray-600 mt-2">Select garments and we'll handle the rest</p>
        </div>

        {/* Service Type Selector */}
        <div className="flex flex-wrap gap-3 justify-center mb-8">
          {services.map((service) => (
            <button
              key={service.id}
              onClick={() => setSelectedService(service.id)}
              className={`px-6 py-3 rounded-lg font-semibold transition-all ${
                selectedService === service.id
                  ? 'bg-blue-600 text-white shadow-lg scale-105'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {service.icon} {service.name}
            </button>
          ))}
        </div>

        {/* Current Service Info */}
        <div className="bg-blue-50 rounded-lg p-4 text-center mb-8">
          <p className="text-gray-700">
            <span className="font-semibold">Selected Service:</span> {getServiceIcon()} {getServiceName()}
          </p>
          <p className="text-sm text-gray-500 mt-1">
            Prices shown below are for {getServiceName()}
          </p>
        </div>

        {/* Garments Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
          {garments.map((garment) => {
            const price = getPrice(garment)
            const quantity = quantities[garment.id] || 0
            const isInBag = laundryBag.some(item => item.id === garment.id && item.service === selectedService)

            return (
              <Card key={garment.id} hover className="relative">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="text-3xl mb-2">{garment.icon}</div>
                    <h3 className="font-semibold text-gray-900">{garment.name}</h3>
                    <p className="text-2xl font-bold text-blue-600 mt-2">
                      ₹{price} <span className="text-sm font-normal text-gray-500">/piece</span>
                    </p>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => updateQuantity(garment.id, -1)}
                      className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center"
                      disabled={quantity === 0}
                    >
                      <Minus size={16} />
                    </button>
                    <span className="w-8 text-center font-semibold">{quantity}</span>
                    <button
                      onClick={() => updateQuantity(garment.id, 1)}
                      className="w-8 h-8 rounded-full bg-blue-100 hover:bg-blue-200 flex items-center justify-center"
                    >
                      <Plus size={16} />
                    </button>
                  </div>
                </div>
                {quantity > 0 && (
                  <button
                    onClick={() => addToBag(garment)}
                    className="mt-4 w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    Add to Bag
                  </button>
                )}
                {isInBag && (
                  <div className="absolute top-2 right-2 bg-green-500 text-white text-xs px-2 py-1 rounded-full">
                    In Bag
                  </div>
                )}
              </Card>
            )
          })}
        </div>

        {/* Laundry Bag Summary */}
        <div className="sticky bottom-0 bg-white border-t border-gray-200 shadow-lg p-4 rounded-t-xl">
          <div className="max-w-7xl mx-auto">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center space-x-4">
                <ShoppingBag className="text-blue-600" size={24} />
                <div>
                  <p className="font-semibold">Laundry Bag</p>
                  <p className="text-sm text-gray-500">
                    {laundryBag.reduce((sum, item) => sum + item.quantity, 0)} items • ₹{totalPrice}
                  </p>
                </div>
              </div>
              <div className="flex space-x-4 w-full sm:w-auto">
                <Button
                  variant="outline"
                  onClick={() => setShowBag(!showBag)}
                  className="flex-1 sm:flex-none"
                >
                  {showBag ? 'Hide Bag' : 'View Bag'}
                </Button>
                <Button
                  onClick={() => {
                    if (laundryBag.length === 0) {
                      alert('Please add some items to your laundry bag first!')
                      return
                    }
                    // Store laundry bag in session storage for checkout
                    sessionStorage.setItem('laundryBag', JSON.stringify(laundryBag))
                    sessionStorage.setItem('selectedService', selectedService)
                    window.location.href = '/checkout'
                  }}
                  className="flex-1 sm:flex-none"
                >
                  Proceed to Checkout
                </Button>
              </div>
            </div>

            {/* Expanded Bag */}
            {showBag && laundryBag.length > 0 && (
              <div className="mt-4 border-t border-gray-200 pt-4">
                {laundryBag.map((item) => (
                  <div key={`${item.id}-${item.service}`} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                    <div className="flex items-center space-x-3">
                      <span className="text-2xl">{item.icon}</span>
                      <div>
                        <p className="font-medium">{item.name}</p>
                        <p className="text-sm text-gray-500">{item.serviceName}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-4">
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => updateBagQuantity(item.id, -1)}
                          className="w-6 h-6 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center"
                        >
                          <Minus size={12} />
                        </button>
                        <span className="w-6 text-center">{item.quantity}</span>
                        <button
                          onClick={() => updateBagQuantity(item.id, 1)}
                          className="w-6 h-6 rounded-full bg-blue-100 hover:bg-blue-200 flex items-center justify-center"
                        >
                          <Plus size={12} />
                        </button>
                      </div>
                      <p className="font-semibold w-16 text-right">
                        ₹{item.quantity * item.pricePerItem}
                      </p>
                      <button
                        onClick={() => removeFromBag(item.id)}
                        className="text-red-500 hover:text-red-700"
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                ))}
                <div className="mt-4 flex justify-between font-bold text-lg">
                  <span>Total</span>
                  <span>₹{totalPrice}</span>
                </div>
                <div className="mt-2 text-sm text-gray-500">
                  * Add ₹25 for pickup & delivery
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Notification for adding to bag */}
        {showBag && (
          <div className="fixed top-20 right-4 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg animate-bounce-in z-50">
            ✅ Added to laundry bag!
          </div>
        )}
      </div>
    </Layout>
  )
}

export default Services