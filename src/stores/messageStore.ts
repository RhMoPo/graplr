import { create } from 'zustand'
import { Message } from '../types/database'
import { messageService } from '../services/messageService'
import { useAuthStore } from './authStore'
import { RealtimeChannel } from '@supabase/supabase-js'

interface MessageState {
  messages: Message[]
  isLoading: boolean
  fetchMessages: (matchId: string) => Promise<void>
  sendMessage: (matchId: string, content: string) => Promise<void>
  subscribeToMessages: (matchId: string) => void
  unsubscribe: () => void
}

let channel: RealtimeChannel | null = null

export const useMessageStore = create<MessageState>((set, get) => ({
  messages: [],
  isLoading: false,

  fetchMessages: async (matchId: string) => {
    set({ isLoading: true })
    try {
      const messages = await messageService.getMessages(matchId)
      set({ messages, isLoading: false })
    } catch {
      set({ isLoading: false })
    }
  },

  sendMessage: async (matchId: string, content: string) => {
    const userId = useAuthStore.getState().user?.id
    if (!userId) return
    try {
      const message = await messageService.sendMessage(matchId, userId, content)
      set((state) => ({ messages: [message, ...state.messages] }))
    } catch {
      // silently fail — message not sent
    }
  },

  subscribeToMessages: (matchId: string) => {
    if (channel) {
      messageService.unsubscribeFromMessages(channel)
    }
    channel = messageService.subscribeToMessages(matchId, (message: Message) => {
      set((state) => {
        if (state.messages.some((m) => m.id === message.id)) return state
        return { messages: [message, ...state.messages] }
      })
    })
  },

  unsubscribe: () => {
    if (channel) {
      messageService.unsubscribeFromMessages(channel)
      channel = null
    }
  },
}))
