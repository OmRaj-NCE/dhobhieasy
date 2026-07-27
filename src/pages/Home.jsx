import React from 'react'
import Layout from '../components/layout/Layout'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'

const Home = () => {
  return (
    <Layout>
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-blue-50 to-white py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto">
            <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
              Laundry Without the{' '}
              <span className="text-blue-600">Daily Headache</span>
            </h1>
            <p className="text-xl text-gray-600 mb-8">
              Schedule a pickup. We'll wash, iron, and deliver.
              <br />
              <span className="text-blue-600 font-semibold">Simple. Reliable. Student-friendly.</span>
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a href="/signup">
                <Button size="lg" className="px-8">
                  Schedule a Pickup
                </Button>
              </a>
              <a href="/pricing">
                <Button variant="outline" size="lg" className="px-8">
                  Check Prices
                </Button>
              </a>
            </div>
          </div>
        </div>
      </section>
      
      {/* Quick Service Check */}
      <section className="py-12 bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mx-auto">
            <div className="bg-blue-50 rounded-xl p-6 text-center">
              <h2 className="text-lg font-semibold text-gray-900 mb-2">
                📍 Do we pick up from your area?
              </h2>
              <div className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
                <input
                  type="text"
                  placeholder="Enter your pincode"
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <Button>Check</Button>
              </div>
              <p className="text-sm text-gray-500 mt-3">
                Currently serving: Bihar Sharif (803108, 803101, 803102)
              </p>
            </div>
          </div>
        </div>
      </section>
      
      {/* How It Works */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">
            How It Works
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                step: '1',
                title: 'Schedule Pickup',
                description: 'Select your clothes, choose a pickup time, and we\'ll come to your door.',
                icon: '📅',
              },
              {
                step: '2',
                title: 'We Wash & Iron',
                description: 'Our team professionally cleans your clothes with care.',
                icon: '🧼',
              },
              {
                step: '3',
                title: 'Delivered to You',
                description: 'Fresh, clean clothes delivered back to you on time.',
                icon: '🚚',
              },
            ].map((item) => (
              <Card key={item.step} className="text-center">
                <div className="text-4xl mb-4">{item.icon}</div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">
                  {item.step}. {item.title}
                </h3>
                <p className="text-gray-600">{item.description}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>
      
      {/* Trust Section */}
      <section className="py-12 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            {[
              { number: '100+', label: 'Happy Customers' },
              { number: '500+', label: 'Orders Delivered' },
              { number: '98%', label: 'On-Time Delivery' },
              { number: '4.9⭐', label: 'Customer Rating' },
            ].map((stat) => (
              <div key={stat.label}>
                <div className="text-2xl font-bold text-blue-600">{stat.number}</div>
                <div className="text-sm text-gray-600">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>
      
      {/* CTA Section */}
      <section className="py-16 bg-blue-600">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">
            Ready to Get Your Clothes Cleaned?
          </h2>
          <p className="text-blue-100 mb-8 text-lg">
            Join hundreds of students in Bihar Sharif using DHOBIEASY
          </p>
          <a href="/signup">
            <Button 
              variant="secondary" 
              size="lg" 
              className="bg-white text-blue-600 hover:bg-blue-50"
            >
              Start Your First Order
            </Button>
          </a>
        </div>
      </section>
    </Layout>
  )
}

export default Home