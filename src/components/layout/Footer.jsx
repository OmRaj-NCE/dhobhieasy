import React from 'react'

const Footer = () => {
  return (
    <footer className="bg-gray-900 text-white mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="space-y-4">
            <h3 className="text-2xl font-bold text-blue-400">🧺 DHOBIEASY</h3>
            <p className="text-gray-400 text-sm">
              Kapde ka tension, humara kaam
            </p>
            <p className="text-gray-500 text-sm">
              Laundry pickup & delivery in Bihar Sharif
            </p>
          </div>
          
          {/* Quick Links */}
          <div>
            <h4 className="font-semibold mb-4">Quick Links</h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li><a href="/services" className="hover:text-white transition-colors">Services</a></li>
              <li><a href="/pricing" className="hover:text-white transition-colors">Pricing</a></li>
              <li><a href="/faq" className="hover:text-white transition-colors">FAQ</a></li>
              <li><a href="/contact" className="hover:text-white transition-colors">Contact</a></li>
            </ul>
          </div>
          
          {/* Support */}
          <div>
            <h4 className="font-semibold mb-4">Support</h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li><a href="/privacy" className="hover:text-white transition-colors">Privacy Policy</a></li>
              <li><a href="/terms" className="hover:text-white transition-colors">Terms & Conditions</a></li>
              <li><a href="/cancellation" className="hover:text-white transition-colors">Cancellation Policy</a></li>
              <li><a href="/refund" className="hover:text-white transition-colors">Refund Policy</a></li>
            </ul>
          </div>
          
          {/* Service Area */}
          <div>
            <h4 className="font-semibold mb-4">Service Area</h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li>📍 Bihar Sharif</li>
              <li>📍 Nalanda</li>
              <li className="text-gray-500">🚀 Expanding soon</li>
            </ul>
          </div>
        </div>
        
        <div className="border-t border-gray-800 mt-8 pt-8 text-center text-sm text-gray-500">
          <p>&copy; {new Date().getFullYear()} DHOBIEASY. All rights reserved.</p>
          <p className="mt-1">Made with ❤️ for Bihar</p>
        </div>
      </div>
    </footer>
  )
}

export default Footer