export const APP_NAME = 'DHOBIEASY'
export const APP_TAGLINE = 'Kapde ka tension, humara kaam'
export const APP_DESCRIPTION = 'Laundry pickup & delivery platform for Bihar'

export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  SIGNUP: '/signup',
  DASHBOARD: '/dashboard',
  ORDER: '/order',
  TRACKING: '/tracking',
  ADMIN: '/admin',
  PRICING: '/pricing',
  SERVICES: '/services',
  CONTACT: '/contact',
  FAQ: '/faq',
}

export const SERVICE_AREAS = {
  launch: {
    pincodes: ['803108', '803101', '803102'],
    name: 'Bihar Sharif',
    city: 'Nalanda',
    state: 'Bihar',
  },
}

export const GARMENT_TYPES = [
  { id: 'shirt', name: 'Shirt', icon: '👕', basePrice: 10 },
  { id: 't-shirt', name: 'T-Shirt', icon: '👕', basePrice: 8 },
  { id: 'jeans', name: 'Jeans', icon: '👖', basePrice: 15 },
  { id: 'trousers', name: 'Trousers', icon: '👖', basePrice: 12 },
  { id: 'kurta', name: 'Kurta', icon: '👔', basePrice: 15 },
  { id: 'pajama', name: 'Pajama', icon: '👖', basePrice: 10 },
  { id: 'shorts', name: 'Shorts', icon: '🩳', basePrice: 8 },
  { id: 'saree', name: 'Saree', icon: '👗', basePrice: 25 },
  { id: 'dupatta', name: 'Dupatta', icon: '🧣', basePrice: 15 },
  { id: 'bedsheet', name: 'Bedsheet', icon: '🛏️', basePrice: 20 },
  { id: 'pillow-cover', name: 'Pillow Cover', icon: '🛏️', basePrice: 10 },
  { id: 'towel', name: 'Towel', icon: '🧵', basePrice: 15 },
  { id: 'curtain', name: 'Curtain', icon: '🪟', basePrice: 30 },
  { id: 'blanket', name: 'Blanket', icon: '🧶', basePrice: 40 },
  { id: 'jacket', name: 'Jacket', icon: '🧥', basePrice: 25 },
]

export const SERVICE_TYPES = [
  { id: 'wash', name: 'Wash Only', icon: '🧼' },
  { id: 'iron', name: 'Iron Only', icon: '👔' },
  { id: 'wash-iron', name: 'Wash + Iron', icon: '✨' },
  { id: 'express', name: 'Express Service', icon: '⚡', extraFee: 50 },
]