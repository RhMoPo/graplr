import { create } from 'zustand'
import { notificationService } from '../services/notificationService'
import { useAuthStore } from './authStore'

interface NotificationState {
  expoPushToken: string | null
  registerAndSave: () => Promise<void>
  cleanup: () => Promise<void>
}

export const useNotificationStore = create<NotificationState>((set, get) => ({
  expoPushToken: null,

  registerAndSave: async () => {
    const userId = useAuthStore.getState().user?.id
    if (!userId) return

    try {
      const token = await notificationService.registerForPushNotifications()
      if (token) {
        await notificationService.savePushToken(userId, token)
        set({ expoPushToken: token })
      }
    } catch (error) {
      console.error('Failed to register push notifications:', error)
    }
  },

  cleanup: async () => {
    const userId = useAuthStore.getState().user?.id
    const { expoPushToken } = get()
    if (userId && expoPushToken) {
      try {
        await notificationService.removePushToken(userId, expoPushToken)
      } catch {
        // silently fail on cleanup
      }
    }
    set({ expoPushToken: null })
  },
}))
