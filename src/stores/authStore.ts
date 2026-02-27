import { create } from 'zustand'
import { Session, User } from '@supabase/supabase-js'
import { authService } from '../services/authService'

interface AuthState {
  user: User | null
  session: Session | null
  isLoading: boolean
  isAuthenticated: boolean
  signUp: (email: string, password: string) => Promise<void>
  signIn: (email: string, password: string) => Promise<void>
  signOut: () => Promise<void>
  initialize: () => Promise<void>
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  session: null,
  isLoading: true,
  isAuthenticated: false,

  signUp: async (email: string, password: string) => {
    set({ isLoading: true })
    try {
      const session = await authService.signUp(email, password)
      set({
        session,
        user: session?.user ?? null,
        isAuthenticated: !!session,
        isLoading: false,
      })
    } catch (error) {
      set({ isLoading: false })
      throw error
    }
  },

  signIn: async (email: string, password: string) => {
    set({ isLoading: true })
    try {
      const session = await authService.signIn(email, password)
      set({
        session,
        user: session?.user ?? null,
        isAuthenticated: !!session,
        isLoading: false,
      })
    } catch (error) {
      set({ isLoading: false })
      throw error
    }
  },

  signOut: async () => {
    set({ isLoading: true })
    try {
      // Clean up push token before signing out
      const { useNotificationStore } = require('./notificationStore')
      await useNotificationStore.getState().cleanup()
      await authService.signOut()
      set({ user: null, session: null, isAuthenticated: false, isLoading: false })
    } catch (error) {
      set({ isLoading: false })
      throw error
    }
  },

  initialize: async () => {
    set({ isLoading: true })
    try {
      const session = await authService.getSession()
      set({
        session,
        user: session?.user ?? null,
        isAuthenticated: !!session,
        isLoading: false,
      })
    } catch {
      set({ isLoading: false })
    }

    authService.onAuthStateChange((_event, session) => {
      set({
        session,
        user: session?.user ?? null,
        isAuthenticated: !!session,
      })
    })
  },
}))
