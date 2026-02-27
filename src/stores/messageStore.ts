import { create } from 'zustand'
import { Message } from '../types/database'
import { messageService } from '../services/messageService'
import { useAuthStore } from './authStore'
import { RealtimeChannel } from '@supabase/supabase-js'

interface MessageState {
  messages: Message[]
  isLoading: boolean
  isOpponentTyping: boolean
  fetchMessages: (matchId: string) => Promise<void>
  sendMessage: (matchId: string, content: string) => Promise<void>
  subscribeToMessages: (matchId: string) => void
  unsubscribe: () => void
  markAsRead: (matchId: string) => Promise<void>
  broadcastTyping: (matchId: string) => void
}

let channel: RealtimeChannel | null = null
let typingChannel: RealtimeChannel | null = null
let typingTimeout: ReturnType<typeof setTimeout> | null = null

export const useMessageStore = create<MessageState>((set, get) => ({
  messages: [],
  isLoading: false,
  isOpponentTyping: false,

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
    if (typingChannel) {
      messageService.unsubscribeFromTyping(typingChannel)
    }

    channel = messageService.subscribeToMessages(
      matchId,
      (message: Message) => {
        set((state) => {
          if (state.messages.some((m) => m.id === message.id)) return state
          return { messages: [message, ...state.messages] }
        })
      },
      (updated: Message) => {
        set((state) => ({
          messages: state.messages.map((m) =>
            m.id === updated.id ? { ...m, read_at: updated.read_at } : m,
          ),
        }))
      },
    )

    typingChannel = messageService.subscribeToTyping(matchId, (_userId: string) => {
      if (typingTimeout) clearTimeout(typingTimeout)
      set({ isOpponentTyping: true })
      typingTimeout = setTimeout(() => {
        set({ isOpponentTyping: false })
      }, 3000)
    })
  },

  unsubscribe: () => {
    if (channel) {
      messageService.unsubscribeFromMessages(channel)
      channel = null
    }
    if (typingChannel) {
      messageService.unsubscribeFromTyping(typingChannel)
      typingChannel = null
    }
    if (typingTimeout) {
      clearTimeout(typingTimeout)
      typingTimeout = null
    }
    set({ isOpponentTyping: false })
  },

  markAsRead: async (matchId: string) => {
    const userId = useAuthStore.getState().user?.id
    if (!userId) return
    try {
      await messageService.markAsRead(matchId, userId)
    } catch {
      // silently fail
    }
  },

  broadcastTyping: (matchId: string) => {
    const userId = useAuthStore.getState().user?.id
    if (!userId) return
    messageService.broadcastTyping(matchId, userId)
  },
}))
