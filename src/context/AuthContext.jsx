import React, { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

const AuthContext = createContext({})

export const useAuth = () => useContext(AuthContext)

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)

  // Function to get or create profile
  const getOrCreateProfile = async (userId, email, userData) => {
    try {
      // First, try to get existing profile
      let { data: profile, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single()

      // If profile doesn't exist, create it
      if (error && error.code === 'PGRST116') {
        const { data: newProfile, error: insertError } = await supabase
          .from('profiles')
          .insert([
            {
              id: userId,
              full_name: userData?.full_name || email?.split('@')[0] || 'User',
              email: email,
              phone: userData?.phone || '',
              is_admin: false,
            }
          ])
          .select()
          .single()

        if (insertError) {
          console.error('Error creating profile:', insertError)
          return null
        }
        return newProfile
      }

      if (error) {
        console.error('Error fetching profile:', error)
        return null
      }

      return profile
    } catch (err) {
      console.error('Profile error:', err)
      return null
    }
  }

  useEffect(() => {
    // Check current session
    const getSession = async () => {
      try {
        const { data: { session }, error } = await supabase.auth.getSession()
        
        if (error) {
          console.error('Session error:', error)
          setLoading(false)
          return
        }

        if (session?.user) {
          setUser(session.user)
          
          // Get or create profile
          const userProfile = await getOrCreateProfile(
            session.user.id,
            session.user.email,
            session.user.user_metadata
          )
          setProfile(userProfile)
        }
      } catch (err) {
        console.error('Auth error:', err)
      } finally {
        setLoading(false)
      }
    }

    getSession()

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        if (session?.user) {
          setUser(session.user)
          
          // Get or create profile
          const userProfile = await getOrCreateProfile(
            session.user.id,
            session.user.email,
            session.user.user_metadata
          )
          setProfile(userProfile)
        } else {
          setUser(null)
          setProfile(null)
        }
        setLoading(false)
      }
    )

    return () => subscription.unsubscribe()
  }, [])

  const signUp = async (email, password, userData) => {
    try {
      // Step 1: Create the user in Supabase Auth
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: userData,
        },
      })

      // If there's an error, return it
      if (error) {
        return { data, error }
      }

      // If user was created successfully, create profile
      if (data.user) {
        // Wait a moment for the database trigger to work
        await new Promise(resolve => setTimeout(resolve, 500))
        
        // Try to create profile manually (in case trigger didn't work)
        const { error: profileError } = await supabase
          .from('profiles')
          .insert([
            {
              id: data.user.id,
              full_name: userData.full_name || '',
              email: email,
              phone: userData.phone || '',
              is_admin: false,
            }
          ])

        // If profile creation fails with duplicate key, that's fine
        if (profileError && profileError.code !== '23505') {
          console.warn('Profile creation warning:', profileError)
        }
      }

      return { data, error }
    } catch (err) {
      console.error('Signup error:', err)
      return { data: null, error: err }
    }
  }

  const signIn = async (email, password) => {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      // After successful login, ensure profile exists
      if (data.user && !error) {
        await getOrCreateProfile(
          data.user.id,
          data.user.email,
          data.user.user_metadata
        )
      }

      return { data, error }
    } catch (err) {
      console.error('Login error:', err)
      return { data: null, error: err }
    }
  }

  const signOut = async () => {
    try {
      const { error } = await supabase.auth.signOut()
      setUser(null)
      setProfile(null)
      return { error }
    } catch (err) {
      console.error('Logout error:', err)
      return { error: err }
    }
  }

  const resetPassword = async (email) => {
    try {
      const { data, error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      })
      return { data, error }
    } catch (err) {
      console.error('Reset password error:', err)
      return { data: null, error: err }
    }
  }

  const updateProfile = async (updates) => {
    if (!user) return { error: 'No user logged in' }
    
    try {
      const { data, error } = await supabase
        .from('profiles')
        .update(updates)
        .eq('id', user.id)
        .select()
        .single()

      if (!error && data) {
        setProfile(data)
      }

      return { data, error }
    } catch (err) {
      console.error('Update profile error:', err)
      return { data: null, error: err }
    }
  }

  const value = {
    user,
    profile,
    loading,
    signUp,
    signIn,
    signOut,
    resetPassword,
    updateProfile,
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}