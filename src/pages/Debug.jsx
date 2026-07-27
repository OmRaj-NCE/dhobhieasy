import React, { useEffect, useState } from 'react'
import Layout from '../components/layout/Layout'

const Debug = () => {
  const [envVars, setEnvVars] = useState({})

  useEffect(() => {
    // This runs in the browser and can access import.meta.env
    const vars = {
      VITE_SUPABASE_URL: import.meta.env.VITE_SUPABASE_URL || '❌ Missing',
      VITE_SUPABASE_ANON_KEY: import.meta.env.VITE_SUPABASE_ANON_KEY ? '✅ Present' : '❌ Missing',
      VITE_EMAILJS_PUBLIC_KEY: import.meta.env.VITE_EMAILJS_PUBLIC_KEY ? '✅ Present' : '❌ Missing',
      VITE_EMAILJS_SERVICE_ID: import.meta.env.VITE_EMAILJS_SERVICE_ID || '❌ Missing',
      VITE_EMAILJS_TEMPLATE_ID: import.meta.env.VITE_EMAILJS_TEMPLATE_ID || '❌ Missing',
    }
    setEnvVars(vars)
    console.log('Environment Variables:', vars)
  }, [])

  return (
    <Layout>
      <div className="max-w-4xl mx-auto px-4 py-12">
        <h1 className="text-2xl font-bold mb-6">🔧 Environment Variables Debug</h1>
        
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="font-semibold text-lg mb-4">Loaded Environment Variables:</h2>
          
          <div className="space-y-3">
            {Object.entries(envVars).map(([key, value]) => (
              <div key={key} className="flex items-center justify-between border-b border-gray-100 py-2">
                <span className="font-mono text-sm text-gray-600">{key}</span>
                <span className={`font-mono text-sm ${value.includes('✅') ? 'text-green-600' : 'text-red-600'}`}>
                  {value}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-6 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <h3 className="font-semibold text-yellow-800">💡 Troubleshooting Tips:</h3>
          <ul className="list-disc list-inside text-sm text-yellow-700 mt-2 space-y-1">
            <li>Make sure all variables start with <code className="bg-yellow-100 px-1 rounded">VITE_</code></li>
            <li>Check Vercel → Settings → Environment Variables</li>
            <li>After adding variables, you MUST redeploy</li>
            <li>Variables are only available in Production builds</li>
          </ul>
        </div>
      </div>
    </Layout>
  )
}

export default Debug