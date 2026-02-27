import { create } from 'zustand'
import { blockService } from '../services/blockService'
import { useAuthStore } from './authStore'

interface BlockState {
  blockedUserIds: string[]
  isLoading: boolean
  fetchBlockedUsers: () => Promise<void>
  blockUser: (userId: string) => Promise<void>
  unblockUser: (userId: string) => Promise<void>
}

export const useBlockStore = create<BlockState>((set, get) => ({
  blockedUserIds: [],
  isLoading: false,

  fetchBlockedUsers: async () => {
    const currentUserId = useAuthStore.getState().user?.id
    if (!currentUserId) return
    set({ isLoading: true })
    try {
      const ids = await blockService.getBlockedUsers(currentUserId)
      set({ blockedUserIds: ids, isLoading: false })
    } catch {
      set({ isLoading: false })
    }
  },

  blockUser: async (userId: string) => {
    const currentUserId = useAuthStore.getState().user?.id
    if (!currentUserId) return
    try {
      await blockService.blockUser(currentUserId, userId)
      set((state) => ({
        blockedUserIds: [...state.blockedUserIds, userId],
      }))
    } catch {
      // silently fail
    }
  },

  unblockUser: async (userId: string) => {
    const currentUserId = useAuthStore.getState().user?.id
    if (!currentUserId) return
    try {
      await blockService.unblockUser(currentUserId, userId)
      set((state) => ({
        blockedUserIds: state.blockedUserIds.filter((id) => id !== userId),
      }))
    } catch {
      // silently fail
    }
  },
}))
