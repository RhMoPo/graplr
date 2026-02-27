import { create } from 'zustand'
import { Profile, SwipeDirection } from '../types/database'
import { swipeService } from '../services/swipeService'
import { useAuthStore } from './authStore'

interface SwipeState {
  stack: Profile[]
  currentIndex: number
  isLoading: boolean
  fetchStack: () => Promise<void>
  swipe: (direction: SwipeDirection) => Promise<boolean>
  nextCard: () => void
}

export const useSwipeStore = create<SwipeState>((set, get) => ({
  stack: [],
  currentIndex: 0,
  isLoading: false,

  fetchStack: async () => {
    const userId = useAuthStore.getState().user?.id
    if (!userId) return
    set({ isLoading: true })
    try {
      const stack = await swipeService.getSwipeStack(userId)
      set({ stack, currentIndex: 0, isLoading: false })
    } catch {
      set({ isLoading: false })
    }
  },

  swipe: async (direction: SwipeDirection) => {
    const { stack, currentIndex } = get()
    const userId = useAuthStore.getState().user?.id
    if (!userId || currentIndex >= stack.length) return false

    const target = stack[currentIndex]
    try {
      const { isMatch } = await swipeService.recordSwipe(userId, target.id, direction)
      set({ currentIndex: currentIndex + 1 })
      return isMatch
    } catch {
      return false
    }
  },

  nextCard: () => {
    set((state) => ({ currentIndex: state.currentIndex + 1 }))
  },
}))
