// Configuration with fallbacks for development
export const config = {
  supabaseUrl: import.meta.env.VITE_SUPABASE_URL || '',
  supabaseAnonKey: import.meta.env.VITE_SUPABASE_ANON_KEY || '',
  emailjsPublicKey: import.meta.env.VITE_EMAILJS_PUBLIC_KEY || '',
  emailjsServiceId: import.meta.env.VITE_EMAILJS_SERVICE_ID || '',
  emailjsTemplateId: import.meta.env.VITE_EMAILJS_TEMPLATE_ID || '',
}

// Log configuration status (only in development)
if (import.meta.env.DEV) {
  console.log('🔧 Configuration loaded:')
  console.log('VITE_SUPABASE_URL:', config.supabaseUrl ? '✅' : '❌')
  console.log('VITE_SUPABASE_ANON_KEY:', config.supabaseAnonKey ? '✅' : '❌')
  console.log('VITE_EMAILJS_PUBLIC_KEY:', config.emailjsPublicKey ? '✅' : '❌')
}