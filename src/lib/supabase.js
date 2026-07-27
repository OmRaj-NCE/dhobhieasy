import { createClient } from '@supabase/supabase-js'
import { config } from './config'

const supabaseUrl = config.supabaseUrl
const supabaseAnonKey = config.supabaseAnonKey

// Check if environment variables exist
if (!supabaseUrl || !supabaseAnonKey) {
  console.error('❌ Missing Supabase environment variables!')
  console.error('VITE_SUPABASE_URL:', supabaseUrl ? 'present' : 'missing')
  console.error('VITE_SUPABASE_ANON_KEY:', supabaseAnonKey ? 'present' : 'missing')
  
  // Show alert in development
  if (import.meta.env.DEV) {
    alert('⚠️ Missing Supabase credentials. Check your .env file.')
  }
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey)