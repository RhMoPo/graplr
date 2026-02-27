import { create } from 'zustand'
import { Match } from '../types/database'
import { matchService, MatchWithDetails } from '../services/matchService'
import { useAuthStore } from './authStore'
import { RealtimeChannel } from '@supabase/supabase-js'

interface MatchState {
  matches: MatchWithDetails[]
  isLoading: boolean
  fetchMatches: () => Promise<void>
  unmatch: (matchId: string) => Promise<void>
  subscribeToNewMatches: () => void
  unsubscribe: () => void
}

let channel: RealtimeChannel | null = null

export const useMatchStore = create<MatchState>((set, get) => ({
  matches: [],
  isLoading: false,

  fetchMatches: async () => {
    const userId = useAuthStore.getState().user?.id
    if (!userId) return
    set({ isLoading: true })
    try {
      const matches = await matchService.getMatches(userId)
      set({ matches, isLoading: false })
    } catch {
      set({ isLoading: false })
    }
  },

  unmatch: async (matchId: string) => {
    try {
      await matchService.unmatch(matchId)
      set((state) => ({
        matches: state.matches.filter((m) => m.id !== matchId),
      }))
    } catch {
      // silently fail
    }
  },

  subscribeToNewMatches: () => {
    const userId = useAuthStore.getState().user?.id
    if (!userId) return

    channel = matchService.subscribeToNewMatches(userId, (_match: Match) => {
      get().fetchMatches()
    })
  },

  unsubscribe: () => {
    if (channel) {
      matchService.unsubscribeFromMatches(channel)
      channel = null
    }
  },
}))
