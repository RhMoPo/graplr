import { notificationService } from '../notificationService'
import { mockSupabase, setMockResult, resetMocks } from '../../test/mocks/supabase'
import * as Notifications from 'expo-notifications'

const DeviceMock = require('expo-device')

beforeEach(() => {
  resetMocks()
  DeviceMock.isDevice = true
})

describe('notificationService', () => {
  describe('registerForPushNotifications', () => {
    it('returns token when permissions are granted', async () => {
      const token = await notificationService.registerForPushNotifications()

      expect(Notifications.getPermissionsAsync).toHaveBeenCalled()
      expect(Notifications.getExpoPushTokenAsync).toHaveBeenCalled()
      expect(token).toBe('ExponentPushToken[test-token]')
    })

    it('returns null when not on a physical device', async () => {
      DeviceMock.isDevice = false

      const token = await notificationService.registerForPushNotifications()

      expect(token).toBeNull()
    })

    it('requests permissions when not already granted', async () => {
      ;(Notifications.getPermissionsAsync as jest.Mock).mockResolvedValueOnce({
        status: 'undetermined',
      })
      ;(Notifications.requestPermissionsAsync as jest.Mock).mockResolvedValueOnce({
        status: 'granted',
      })

      const token = await notificationService.registerForPushNotifications()

      expect(Notifications.requestPermissionsAsync).toHaveBeenCalled()
      expect(token).toBe('ExponentPushToken[test-token]')
    })

    it('returns null when permissions are denied', async () => {
      ;(Notifications.getPermissionsAsync as jest.Mock).mockResolvedValueOnce({
        status: 'denied',
      })
      ;(Notifications.requestPermissionsAsync as jest.Mock).mockResolvedValueOnce({
        status: 'denied',
      })

      const token = await notificationService.registerForPushNotifications()

      expect(token).toBeNull()
    })
  })

  describe('savePushToken', () => {
    it('upserts push token to supabase', async () => {
      setMockResult(null)

      await notificationService.savePushToken('user-1', 'ExponentPushToken[abc]')

      expect(mockSupabase.from).toHaveBeenCalledWith('push_tokens')
      const builder = mockSupabase.from.mock.results[0].value
      expect(builder.upsert).toHaveBeenCalledWith(
        { user_id: 'user-1', token: 'ExponentPushToken[abc]', platform: 'ios' },
        { onConflict: 'user_id,token' }
      )
    })

    it('throws when supabase returns an error', async () => {
      setMockResult(null, new Error('insert failed'))

      await expect(
        notificationService.savePushToken('user-1', 'ExponentPushToken[abc]')
      ).rejects.toThrow('insert failed')
    })
  })

  describe('removePushToken', () => {
    it('deletes push token from supabase', async () => {
      setMockResult(null)

      await notificationService.removePushToken('user-1', 'ExponentPushToken[abc]')

      expect(mockSupabase.from).toHaveBeenCalledWith('push_tokens')
      const builder = mockSupabase.from.mock.results[0].value
      expect(builder.delete).toHaveBeenCalled()
      expect(builder.eq).toHaveBeenCalledWith('user_id', 'user-1')
      expect(builder.eq).toHaveBeenCalledWith('token', 'ExponentPushToken[abc]')
    })

    it('throws when supabase returns an error', async () => {
      setMockResult(null, new Error('delete failed'))

      await expect(
        notificationService.removePushToken('user-1', 'ExponentPushToken[abc]')
      ).rejects.toThrow('delete failed')
    })
  })
})
