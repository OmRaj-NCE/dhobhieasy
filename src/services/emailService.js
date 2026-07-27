import emailjs from '@emailjs/browser'

// Get credentials from environment variables
const PUBLIC_KEY = import.meta.env.VITE_EMAILJS_PUBLIC_KEY
const SERVICE_ID = import.meta.env.VITE_EMAILJS_SERVICE_ID
const TEMPLATE_ID = import.meta.env.VITE_EMAILJS_TEMPLATE_ID

// Initialize EmailJS
emailjs.init(PUBLIC_KEY)

// Status message mapping
const getStatusMessage = (status, orderNumber) => {
  const messages = {
    'pending': `Your order #${orderNumber} has been placed successfully! We'll pick up your laundry soon.`,
    'pickup_scheduled': `Pickup has been scheduled for your order #${orderNumber}. Our partner will arrive at the selected time.`,
    'picked_up': `Great news! Your laundry for order #${orderNumber} has been picked up. We'll start processing it soon.`,
    'processing': `Your laundry for order #${orderNumber} is now being processed. We'll keep you updated.`,
    'washing': `Your clothes for order #${orderNumber} are being washed with care.`,
    'drying': `Your clothes for order #${orderNumber} are being dried.`,
    'ironing': `Your clothes for order #${orderNumber} are being ironed to perfection.`,
    'quality_check': `Quality check in progress for order #${orderNumber}. We ensure everything is perfect.`,
    'ready_for_delivery': `Your laundry for order #${orderNumber} is ready for delivery!`,
    'out_for_delivery': `Your laundry for order #${orderNumber} is out for delivery!`,
    'delivered': `🎊 Your laundry for order #${orderNumber} has been delivered! Thank you for choosing DHOBIEASY.`,
    'cancelled': `Your order #${orderNumber} has been cancelled. If this was a mistake, please contact support.`,
  }
  return messages[status] || `Your order #${orderNumber} status has been updated to: ${status}`
}

const getEmoji = (status) => {
  const emojis = {
    'pending': '🎉',
    'pickup_scheduled': '📅',
    'picked_up': '🧺',
    'processing': '⚙️',
    'washing': '🧼',
    'drying': '☀️',
    'ironing': '👔',
    'quality_check': '✅',
    'ready_for_delivery': '📦',
    'out_for_delivery': '🚚',
    'delivered': '🎊',
    'cancelled': '😔',
  }
  return emojis[status] || '📌'
}

export const sendOrderEmail = async (orderData) => {
  try {
    const { 
      email, 
      customer_name, 
      order_number, 
      order_id, 
      status,
      pickup_date,
      pickup_time,
      total
    } = orderData

    const statusMessage = getStatusMessage(status, order_number)
    const emoji = getEmoji(status)

    // Prepare template parameters
    const templateParams = {
      to_email: email,
      customer_name: customer_name || 'Customer',
      order_number: order_number,
      order_id: order_id,
      status: status,
      status_message: statusMessage,
      emoji: emoji,
      pickup_date: pickup_date || 'Not set',
      pickup_time: pickup_time || 'Not set',
      total: total || '0',
    }

    console.log('📧 Sending email with params:', templateParams)

    // Send email using EmailJS
    const response = await emailjs.send(
      SERVICE_ID,
      TEMPLATE_ID,
      templateParams
    )

    console.log('✅ Email sent successfully:', response)
    return { success: true, response }

  } catch (error) {
    console.error('❌ Email sending failed:', error)
    return { success: false, error: error.message }
  }
}

// Function to send order confirmation
export const sendOrderConfirmation = async (orderData) => {
  // Same as sendOrderEmail but with default status 'pending'
  return sendOrderEmail({
    ...orderData,
    status: 'pending'
  })
}