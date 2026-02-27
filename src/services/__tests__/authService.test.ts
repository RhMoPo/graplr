import { authService } from '../authService'
import { mockSupabase, resetMocks } from '../../test/mocks/supabase'

beforeEach(() => {
  resetMocks()
})

describe('authService', () => {
  describe('signUp', () => {
    it('calls supabase.auth.signUp with correct args and returns session', async () => {
      const mockSession = { access_token: 'token', user: { id: 'user-1' } }
      mockSupabase.auth.signUp.mockResolvedValue({
        data: { session: mockSession },
        error: null,
      })

      const result = await authService.signUp('test@example.com', 'password123')

      expect(mockSupabase.auth.signUp).toHaveBeenCalledWith({
        email: 'test@example.com',
        password: 'password123',
      })
      expect(result).toBe(mockSession)
    })

    it('throws on error', async () => {
      mockSupabase.auth.signUp.mockResolvedValue({
        data: { session: null },
        error: new Error('User already exists'),
      })

      await expect(authService.signUp('test@example.com', 'pw')).rejects.toThrow(
        'User already exists',
      )
    })
  })

  describe('signIn', () => {
    it('calls supabase.auth.signInWithPassword with correct args', async () => {
      const mockSession = { access_token: 'token', user: { id: 'user-1' } }
      mockSupabase.auth.signInWithPassword.mockResolvedValue({
        data: { session: mockSession },
        error: null,
      })

      const result = await authService.signIn('test@example.com', 'password123')

      expect(mockSupabase.auth.signInWithPassword).toHaveBeenCalledWith({
        email: 'test@example.com',
        password: 'password123',
      })
      expect(result).toBe(mockSession)
    })

    it('throws on error', async () => {
      mockSupabase.auth.signInWithPassword.mockResolvedValue({
        data: { session: null },
        error: new Error('Invalid credentials'),
      })

      await expect(authService.signIn('test@example.com', 'pw')).rejects.toThrow(
        'Invalid credentials',
      )
    })
  })

  describe('signOut', () => {
    it('calls supabase.auth.signOut', async () => {
      mockSupabase.auth.signOut.mockResolvedValue({ error: null })

      await authService.signOut()

      expect(mockSupabase.auth.signOut).toHaveBeenCalled()
    })

    it('throws on error', async () => {
      mockSupabase.auth.signOut.mockResolvedValue({
        error: new Error('Network error'),
      })

      await expect(authService.signOut()).rejects.toThrow('Network error')
    })
  })

  describe('getSession', () => {
    it('returns session data', async () => {
      const mockSession = { access_token: 'token', user: { id: 'user-1' } }
      mockSupabase.auth.getSession.mockResolvedValue({
        data: { session: mockSession },
        error: null,
      })

      const result = await authService.getSession()

      expect(result).toBe(mockSession)
    })

    it('returns null when no session', async () => {
      mockSupabase.auth.getSession.mockResolvedValue({
        data: { session: null },
        error: null,
      })

      const result = await authService.getSession()

      expect(result).toBeNull()
    })
  })

  describe('onAuthStateChange', () => {
    it('registers callback and returns subscription', () => {
      const callback = jest.fn()

      const subscription = authService.onAuthStateChange(callback)

      expect(mockSupabase.auth.onAuthStateChange).toHaveBeenCalledWith(callback)
      expect(subscription).toBeDefined()
      expect(subscription.unsubscribe).toBeDefined()
    })
  })
})
