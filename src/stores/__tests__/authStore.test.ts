import { useAuthStore } from '../authStore'
import { mockSupabase, resetMocks } from '../../test/mocks/supabase'

// Mock the authService which uses supabase internally
jest.mock('../../services/authService', () => ({
  authService: {
    signUp: jest.fn(),
    signIn: jest.fn(),
    signOut: jest.fn(),
    getSession: jest.fn(),
    onAuthStateChange: jest.fn(() => ({ unsubscribe: jest.fn() })),
  },
}))

import { authService } from '../../services/authService'

const mockedAuthService = authService as jest.Mocked<typeof authService>

beforeEach(() => {
  resetMocks()
  // Reset the zustand store between tests
  useAuthStore.setState({
    user: null,
    session: null,
    isLoading: true,
    isAuthenticated: false,
  })
  jest.clearAllMocks()
})

describe('authStore', () => {
  describe('signIn', () => {
    it('updates user and session state on successful sign in', async () => {
      const mockSession = {
        access_token: 'token',
        user: { id: 'user-1', email: 'test@example.com' },
      } as any

      mockedAuthService.signIn.mockResolvedValue(mockSession)

      await useAuthStore.getState().signIn('test@example.com', 'password')

      const state = useAuthStore.getState()
      expect(state.session).toBe(mockSession)
      expect(state.user).toEqual(mockSession.user)
      expect(state.isAuthenticated).toBe(true)
      expect(state.isLoading).toBe(false)
    })

    it('sets isLoading to false on error', async () => {
      mockedAuthService.signIn.mockRejectedValue(new Error('fail'))

      await expect(
        useAuthStore.getState().signIn('test@example.com', 'pw'),
      ).rejects.toThrow('fail')

      expect(useAuthStore.getState().isLoading).toBe(false)
      expect(useAuthStore.getState().isAuthenticated).toBe(false)
    })
  })

  describe('signOut', () => {
    it('clears state on sign out', async () => {
      // Set initial authenticated state
      useAuthStore.setState({
        user: { id: 'user-1' } as any,
        session: { access_token: 'token' } as any,
        isAuthenticated: true,
        isLoading: false,
      })

      mockedAuthService.signOut.mockResolvedValue(undefined)

      await useAuthStore.getState().signOut()

      const state = useAuthStore.getState()
      expect(state.user).toBeNull()
      expect(state.session).toBeNull()
      expect(state.isAuthenticated).toBe(false)
      expect(state.isLoading).toBe(false)
    })
  })

  describe('isAuthenticated', () => {
    it('is false when no session', () => {
      expect(useAuthStore.getState().isAuthenticated).toBe(false)
    })

    it('is true after successful signIn', async () => {
      const mockSession = {
        access_token: 'token',
        user: { id: 'user-1' },
      } as any
      mockedAuthService.signIn.mockResolvedValue(mockSession)

      await useAuthStore.getState().signIn('test@example.com', 'pw')

      expect(useAuthStore.getState().isAuthenticated).toBe(true)
    })
  })

  describe('signUp', () => {
    it('updates user and session state on successful sign up', async () => {
      const mockSession = {
        access_token: 'token',
        user: { id: 'user-1', email: 'new@example.com' },
      } as any

      mockedAuthService.signUp.mockResolvedValue(mockSession)

      await useAuthStore.getState().signUp('new@example.com', 'password')

      const state = useAuthStore.getState()
      expect(state.session).toBe(mockSession)
      expect(state.user).toEqual(mockSession.user)
      expect(state.isAuthenticated).toBe(true)
      expect(state.isLoading).toBe(false)
    })
  })
})
