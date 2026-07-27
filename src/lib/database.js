import { supabase } from './supabase'

// ============================================
// PROFILE OPERATIONS
// ============================================

export const getProfile = async (userId) => {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single()
  return { data, error }
}

export const updateProfile = async (userId, updates) => {
  const { data, error } = await supabase
    .from('profiles')
    .update(updates)
    .eq('id', userId)
  return { data, error }
}

// ============================================
// ADDRESS OPERATIONS
// ============================================

export const getAddresses = async (userId) => {
  const { data, error } = await supabase
    .from('addresses')
    .select('*')
    .eq('user_id', userId)
    .order('is_default', { ascending: false })
  return { data, error }
}

export const addAddress = async (addressData) => {
  const { data, error } = await supabase
    .from('addresses')
    .insert([addressData])
    .select()
  return { data, error }
}

export const updateAddress = async (addressId, updates) => {
  const { data, error } = await supabase
    .from('addresses')
    .update(updates)
    .eq('id', addressId)
    .select()
  return { data, error }
}

export const deleteAddress = async (addressId) => {
  const { error } = await supabase
    .from('addresses')
    .delete()
    .eq('id', addressId)
  return { error }
}

// ============================================
// GARMENT OPERATIONS (Public)
// ============================================

export const getGarments = async () => {
  const { data, error } = await supabase
    .from('garments')
    .select('*')
    .eq('is_active', true)
    .order('name')
  return { data, error }
}

// ============================================
// SERVICES OPERATIONS (Public)
// ============================================

export const getServices = async () => {
  const { data, error } = await supabase
    .from('services')
    .select('*')
    .eq('is_active', true)
  return { data, error }
}

// ============================================
// SERVICEABLE AREA OPERATIONS
// ============================================

export const checkPincode = async (pincode) => {
  const { data, error } = await supabase
    .from('serviceable_pincodes')
    .select('*')
    .eq('pincode', pincode)
    .eq('is_active', true)
    .single()
  return { data, error }
}

export const getPickupSlots = async () => {
  const today = new Date().getDay()
  const { data, error } = await supabase
    .from('pickup_slots')
    .select('*')
    .eq('day_of_week', today)
    .eq('is_active', true)
    .order('time_slot')
  return { data, error }
}

// ============================================
// ORDER OPERATIONS
// ============================================

export const createOrder = async (orderData) => {
  const { data, error } = await supabase
    .from('orders')
    .insert([orderData])
    .select()
  return { data, error }
}

export const getOrders = async (userId) => {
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
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
  return { data, error }
}

export const getOrderById = async (orderId) => {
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
    .eq('id', orderId)
    .single()
  return { data, error }
}

// ============================================
// ORDER STATUS HISTORY
// ============================================

export const getOrderStatusHistory = async (orderId) => {
  const { data, error } = await supabase
    .from('order_status_history')
    .select('*')
    .eq('order_id', orderId)
    .order('created_at', { ascending: true })
  return { data, error }
}

export const addOrderStatus = async (orderId, status, note = '') => {
  const { data, error } = await supabase
    .from('order_status_history')
    .insert([{
      order_id: orderId,
      status: status,
      note: note,
    }])
    .select()
  return { data, error }
}

// ============================================
// WAITLIST OPERATIONS
// ============================================

export const addToWaitlist = async (waitlistData) => {
  const { data, error } = await supabase
    .from('waitlist')
    .insert([waitlistData])
    .select()
  return { data, error }
}

// ============================================
// ADMIN OPERATIONS
// ============================================

export const isAdmin = async (userId) => {
  const { data, error } = await supabase
    .from('profiles')
    .select('is_admin')
    .eq('id', userId)
    .single()
  return { isAdmin: data?.is_admin || false, error }
}

export const getAllOrders = async () => {
  const { data, error } = await supabase
    .from('orders')
    .select(`
      *,
      profile:profiles(full_name, email, phone),
      address:addresses(*)
    `)
    .order('created_at', { ascending: false })
  return { data, error }
}

export const updateOrderStatus = async (orderId, status) => {
  const { data, error } = await supabase
    .from('orders')
    .update({ status: status })
    .eq('id', orderId)
    .select()
  return { data, error }
}