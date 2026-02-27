import { useSwipeStore } from '../swipeStore'
import { useAuthStore } from '../authStore'
import { resetMocks } from '../../test/mocks/supabase'
import { createProfile } from '../../test/factories'

jest.mock('../../services/swipeService', () => ({
  swipeService: {
    getSwipeStack: jest.fn(),
    recordSwipe: jest.fn(),
  },
}))

jest.mock('../../services/authService', () => ({
  authService: {
    signUp: jest.fn(),
    signIn: jest.fn(),
    signOut: jest.fn(),
    getSession: jest.fn(),
    onAuthStateChange: jest.fn(() => ({ unsubscribe: jest.fn() })),
  },
}))

import { swipeService } from '../../services/swipeService'

const mockedSwipeService = swipeService as jest.Mocked<typeof swipeService>

beforeEach(() => {
  resetMocks()
  useSwipeStore.setState({
    stack: [],
    currentIndex: 0,
    isLoading: false,
  })
  useAuthStore.setState({
    user: { id: 'user-1' } as any,
    session: {} as any,
    isAuthenticated: true,
    isLoading: false,
  })
  jest.clearAllMocks()
})

describe('swipeStore', () => {
  describe('fetchStack', () => {
    it('populates stack array', async () => {
      const profiles = [createProfile(), createProfile(), createProfile()]
      mockedSwipeService.getSwipeStack.mockResolvedValue(profiles)

      await useSwipeStore.getState().fetchStack()

      const state = useSwipeStore.getState()
      expect(state.stack).toEqual(profiles)
      expect(state.currentIndex).toBe(0)
      expect(state.isLoading).toBe(false)
    })

    it('does nothing when user is not authenticated', async () => {
      useAuthStore.setState({ user: null })

      await useSwipeStore.getState().fetchStack()

      expect(mockedSwipeService.getSwipeStack).not.toHaveBeenCalled()
    })
  })

  describe('swipe', () => {
    it('removes current card from stack by incrementing index', async () => {
      const profiles = [createProfile(), createProfile()]
      useSwipeStore.setState({ stack: profiles, currentIndex: 0 })
      mockedSwipeService.recordSwipe.mockResolvedValue({
        swipe: {} as any,
        isMatch: false,
      })

      await useSwipeStore.getState().swipe('right')

      expect(useSwipeStore.getState().currentIndex).toBe(1)
    })

    it('returns isMatch from service', async () => {
      const profiles = [createProfile()]
      useSwipeStore.setState({ stack: profiles, currentIndex: 0 })
      mockedSwipeService.recordSwipe.mockResolvedValue({
        swipe: {} as any,
        isMatch: true,
      })

      const result = await useSwipeStore.getState().swipe('right')

      expect(result).toBe(true)
    })
  })

  describe('empty stack handling', () => {
    it('returns false when stack is empty', async () => {
      useSwipeStore.setState({ stack: [], currentIndex: 0 })

      const result = await useSwipeStore.getState().swipe('right')

      expect(result).toBe(false)
      expect(mockedSwipeService.recordSwipe).not.toHaveBeenCalled()
    })

    it('returns false when currentIndex is past end of stack', async () => {
      const profiles = [createProfile()]
      useSwipeStore.setState({ stack: profiles, currentIndex: 1 })

      const result = await useSwipeStore.getState().swipe('left')

      expect(result).toBe(false)
      expect(mockedSwipeService.recordSwipe).not.toHaveBeenCalled()
    })
  })
})
