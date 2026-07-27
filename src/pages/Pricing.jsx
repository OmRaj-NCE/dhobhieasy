import React, { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import Layout from '../components/layout/Layout'
import Card from '../components/ui/Card'
import { Check } from 'lucide-react'

const Pricing = () => {
  const [garments, setGarments] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchGarments()
  }, [])

  const fetchGarments = async () => {
    const { data } = await supabase
      .from('garments')
      .select('*')
      .eq('is_active', true)
      .order('name')
    
    if (data) setGarments(data)
    setLoading(false)
  }

  // Group garments by category
  const categories = {
    'Clothing': ['Shirt', 'T-Shirt', 'Jeans', 'Trousers', 'Kurta', 'Pajama', 'Shorts'],
    'Traditional': ['Saree', 'Dupatta'],
    'Home': ['Bedsheet', 'Pillow Cover', 'Towel', 'Curtain', 'Blanket'],
    'Outerwear': ['Jacket']
  }

  const getCategory = (garmentName) => {
    for (const [category, items] of Object.entries(categories)) {
      if (items.includes(garmentName)) return category
    }
    return 'Other'
  }

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-3xl font-bold text-gray-900">Transparent Pricing</h1>
          <p className="text-gray-600 mt-2">No hidden charges. Pay only for what you need.</p>
        </div>

        {/* Price Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <Card className="bg-blue-50 border-blue-200">
            <div className="text-center">
              <div className="text-3xl mb-2">🧼</div>
              <h3 className="font-bold text-gray-900">Wash Only</h3>
              <p className="text-sm text-gray-600">Starting from ₹6/piece</p>
              <p className="text-xs text-gray-500 mt-2">Professional washing with care</p>
            </div>
          </Card>

          <Card className="bg-purple-50 border-purple-200">
            <div className="text-center">
              <div className="text-3xl mb-2">👔</div>
              <h3 className="font-bold text-gray-900">Iron Only</h3>
              <p className="text-sm text-gray-600">Starting from ₹5/piece</p>
              <p className="text-xs text-gray-500 mt-2">Crisp, professional ironing</p>
            </div>
          </Card>

          <Card className="bg-green-50 border-green-200">
            <div className="text-center">
              <div className="text-3xl mb-2">✨</div>
              <h3 className="font-bold text-gray-900">Wash + Iron</h3>
              <p className="text-sm text-gray-600">Starting from ₹8/piece</p>
              <p className="text-xs text-gray-500 mt-2">Complete cleaning service</p>
            </div>
          </Card>
        </div>

        {/* Full Price Table */}
        <Card>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 font-semibold text-gray-900">Garment</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-900">Category</th>
                  <th className="text-right py-3 px-4 font-semibold text-gray-900">Wash</th>
                  <th className="text-right py-3 px-4 font-semibold text-gray-900">Iron</th>
                  <th className="text-right py-3 px-4 font-semibold text-gray-900">Wash + Iron</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="5" className="text-center py-8 text-gray-500">Loading prices...</td>
                  </tr>
                ) : (
                  garments.map((garment) => (
                    <tr key={garment.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                      <td className="py-3 px-4">
                        <div className="flex items-center space-x-2">
                          <span className="text-2xl">{garment.icon}</span>
                          <span className="font-medium text-gray-900">{garment.name}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-gray-600">{getCategory(garment.name)}</td>
                      <td className="py-3 px-4 text-right font-medium text-gray-900">
                        {garment.base_price_wash ? `₹${garment.base_price_wash}` : '—'}
                      </td>
                      <td className="py-3 px-4 text-right font-medium text-gray-900">
                        {garment.base_price_iron ? `₹${garment.base_price_iron}` : '—'}
                      </td>
                      <td className="py-3 px-4 text-right font-bold text-blue-600">
                        {garment.base_price_wash_iron ? `₹${garment.base_price_wash_iron}` : '—'}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Additional Fees */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card>
            <h3 className="font-bold text-gray-900 mb-4">📦 Delivery & Pickup</h3>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-600">Pickup + Delivery</span>
                <span className="font-semibold">₹25 flat</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Express Service</span>
                <span className="font-semibold text-blue-600">+₹50</span>
              </div>
              <p className="text-sm text-gray-500 mt-2">Free delivery on orders above ₹500</p>
            </div>
          </Card>

          <Card>
            <h3 className="font-bold text-gray-900 mb-4">💡 Why Choose DHOBIEASY?</h3>
            <ul className="space-y-2">
              <li className="flex items-center space-x-2 text-gray-600">
                <Check className="text-green-500" size={18} />
                <span>No hidden charges</span>
              </li>
              <li className="flex items-center space-x-2 text-gray-600">
                <Check className="text-green-500" size={18} />
                <span>Digital receipt for every item</span>
              </li>
              <li className="flex items-center space-x-2 text-gray-600">
                <Check className="text-green-500" size={18} />
                <span>Pickup & delivery at your convenience</span>
              </li>
              <li className="flex items-center space-x-2 text-gray-600">
                <Check className="text-green-500" size={18} />
                <span>Student-friendly prices</span>
              </li>
            </ul>
          </Card>
        </div>

        {/* CTA */}
        <div className="mt-12 text-center">
          <p className="text-gray-600 mb-4">Ready to get started?</p>
          <a href="/services">
            <button className="bg-blue-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors">
              Start Your Laundry
            </button>
          </a>
        </div>
      </div>
    </Layout>
  )
}

export default Pricing