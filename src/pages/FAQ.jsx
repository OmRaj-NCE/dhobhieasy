import React, { useState } from 'react'
import Layout from '../components/layout/Layout'
import Card from '../components/ui/Card'

const FAQ = () => {
  const [openIndex, setOpenIndex] = useState(null)

  const faqs = [
    {
      question: 'How does DHOBIEASY work?',
      answer: 'Simply select your garments, choose a service (Wash, Iron, or Wash+Iron), and schedule a pickup. We\'ll collect your laundry, clean it professionally, and deliver it back to you.'
    },
    {
      question: 'What areas do you serve?',
      answer: 'Currently serving Bihar Sharif (803108, 803101, 803102). We\'re expanding to more areas soon! Enter your pincode on our homepage to check availability.'
    },
    {
      question: 'How much does it cost?',
      answer: 'Prices start from ₹6 per garment for washing, ₹5 for ironing, and ₹8 for Wash+Iron. Delivery fee is ₹25 flat. Check our Pricing page for a complete list.'
    },
    {
      question: 'What services do you offer?',
      answer: 'We offer Wash Only, Iron Only, Wash + Iron, and Express Service. We handle all types of garments including shirts, jeans, kurtas, sarees, bedsheets, and more.'
    },
    {
      question: 'How do I schedule a pickup?',
      answer: 'Add items to your laundry bag, proceed to checkout, select your address, choose a pickup date and time slot, and place your order. We\'ll confirm your pickup.'
    },
    {
      question: 'When will my laundry be delivered?',
      answer: 'Standard delivery is 24-48 hours. Express service is available for next-day delivery. You can track your order status in real-time on your dashboard.'
    },
    {
      question: 'What payment methods do you accept?',
      answer: 'We currently accept Cash on Delivery (COD). Online payments (UPI, cards) are coming soon!'
    },
    {
      question: 'Can I cancel or modify my order?',
      answer: 'Yes, you can cancel or modify your order before pickup. Contact our support team for assistance. Once picked up, cancellations may not be possible.'
    },
    {
      question: 'What if my clothes get damaged?',
      answer: 'We take great care of your clothes. In case of any damage, we have a clear policy. Contact our support team and we\'ll resolve the issue promptly.'
    },
    {
      question: 'Do you offer student discounts?',
      answer: 'Yes! We offer special discounts for students. Contact us with your student ID for details. We also have hostel group pickup options.'
    }
  ]

  const toggleFAQ = (index) => {
    setOpenIndex(openIndex === index ? null : index)
  }

  return (
    <Layout>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-3xl font-bold text-gray-900">Frequently Asked Questions</h1>
          <p className="text-gray-600 mt-2">Find answers to common questions about our laundry service</p>
        </div>

        {/* FAQ List */}
        <div className="space-y-4">
          {faqs.map((faq, index) => (
            <Card key={index} className="overflow-hidden">
              <button
                onClick={() => toggleFAQ(index)}
                className="w-full text-left p-4 flex justify-between items-center hover:bg-gray-50 transition-colors"
              >
                <span className="font-semibold text-gray-900">{faq.question}</span>
                <span className="text-2xl text-blue-600">
                  {openIndex === index ? '−' : '+'}
                </span>
              </button>
              {openIndex === index && (
                <div className="p-4 pt-0 text-gray-600 border-t border-gray-100">
                  {faq.answer}
                </div>
              )}
            </Card>
          ))}
        </div>

        {/* Still Have Questions */}
        <div className="mt-12 text-center">
          <Card className="bg-blue-50 border-blue-200">
            <h3 className="font-bold text-gray-900 mb-2">Still have questions?</h3>
            <p className="text-gray-600 mb-4">We're here to help!</p>
            <div className="flex flex-wrap justify-center gap-4">
              <a href="/contact">
                <button className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors">
                  Contact Us
                </button>
              </a>
              <a href="mailto:support@dhobieasy.com">
                <button className="border border-blue-600 text-blue-600 px-6 py-2 rounded-lg hover:bg-blue-50 transition-colors">
                  Email Support
                </button>
              </a>
            </div>
          </Card>
        </div>
      </div>
    </Layout>
  )
}

export default FAQ