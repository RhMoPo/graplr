import { Session, AuthChangeEvent } from '@supabase/supabase-js'
import { supabase } from '../lib/supabase'

export const authService = {
  signUp: async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signUp({ email, password })
    if (error) throw error
    return data.session
  },

  signIn: async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) throw error
    return data.session
  },

  signInWithGoogle: async () => {
    // OAuth providers require Expo AuthSession for React Native.
    // This is a placeholder — full implementation needs expo-auth-session
    // and deep-link redirect configuration.
    const { error } = await supabase.auth.signInWithOAuth({ provider: 'google' })
    if (error) throw error
  },

  signInWithApple: async () => {
    // OAuth providers require Expo AuthSession for React Native.
    // This is a placeholder — full implementation needs expo-auth-session
    // and deep-link redirect configuration.
    const { error } = await supabase.auth.signInWithOAuth({ provider: 'apple' })
    if (error) throw error
  },

  signOut: async () => {
    const { error } = await supabase.auth.signOut()
    if (error) throw error
  },

  getSession: async (): Promise<Session | null> => {
    const { data, error } = await supabase.auth.getSession()
    if (error) throw error
    return data.session
  },

  onAuthStateChange: (callback: (event: AuthChangeEvent, session: Session | null) => void) => {
    const { data } = supabase.auth.onAuthStateChange(callback)
    return data.subscription
  },
}
