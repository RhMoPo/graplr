import { useMatchStore } from '../matchStore'
import { useAuthStore } from '../authStore'
import { resetMocks } from '../../test/mocks/supabase'
import { createMatch, createProfile, createMessage } from '../../test/factories'

jest.mock('../../services/matchService', () => ({
  matchService: {
    getMatches: jest.fn(),
    unmatch: jest.fn(),
    subscribeToNewMatches: jest.fn(),
    unsubscribeFromMatches: jest.fn(),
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

import { matchService } from '../../services/matchService'

const mockedMatchService = matchService as jest.Mocked<typeof matchService>

beforeEach(() => {
  resetMocks()
  useMatchStore.setState({
    matches: [],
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

describe('matchStore', () => {
  describe('fetchMatches', () => {
    it('populates matches array', async () => {
      const opponent = createProfile()
      const matchWithDetails = {
        ...createMatch({ user1_id: 'user-1', user2_id: opponent.id }),
        opponent,
        lastMessage: createMessage(),
      }
      mockedMatchService.getMatches.mockResolvedValue([matchWithDetails])

      await useMatchStore.getState().fetchMatches()

      const state = useMatchStore.getState()
      expect(state.matches).toHaveLength(1)
      expect(state.matches[0].opponent).toEqual(opponent)
      expect(state.isLoading).toBe(false)
    })

    it('does nothing when user is not authenticated', async () => {
      useAuthStore.setState({ user: null })

      await useMatchStore.getState().fetchMatches()

      expect(mockedMatchService.getMatches).not.toHaveBeenCalled()
    })
  })

  describe('unmatch', () => {
    it('removes match from state on success', async () => {
      const opponent = createProfile()
      const match1 = {
        ...createMatch({ id: 'match-1', user1_id: 'user-1', user2_id: opponent.id }),
        opponent,
        lastMessage: createMessage(),
      }
      const match2 = {
        ...createMatch({ id: 'match-2', user1_id: 'user-1', user2_id: opponent.id }),
        opponent,
        lastMessage: null,
      }
      useMatchStore.setState({ matches: [match1, match2] })
      mockedMatchService.unmatch.mockResolvedValue(undefined)

      await useMatchStore.getState().unmatch('match-1')

      const state = useMatchStore.getState()
      expect(state.matches).toHaveLength(1)
      expect(state.matches[0].id).toBe('match-2')
      expect(mockedMatchService.unmatch).toHaveBeenCalledWith('match-1')
    })

    it('keeps state unchanged on error', async () => {
      const opponent = createProfile()
      const match1 = {
        ...createMatch({ id: 'match-1', user1_id: 'user-1', user2_id: opponent.id }),
        opponent,
        lastMessage: null,
      }
      useMatchStore.setState({ matches: [match1] })
      mockedMatchService.unmatch.mockRejectedValue(new Error('fail'))

      await useMatchStore.getState().unmatch('match-1')

      const state = useMatchStore.getState()
      expect(state.matches).toHaveLength(1)
    })
  })

  describe('isLoading', () => {
    it('toggles correctly during fetch', async () => {
      let resolvePromise!: (value: any) => void
      const pending = new Promise<any>((resolve) => {
        resolvePromise = resolve
      })
      mockedMatchService.getMatches.mockReturnValue(pending)

      const fetchPromise = useMatchStore.getState().fetchMatches()

      // isLoading should be true while fetching
      expect(useMatchStore.getState().isLoading).toBe(true)

      resolvePromise([])
      await fetchPromise

      // isLoading should be false after fetch completes
      expect(useMatchStore.getState().isLoading).toBe(false)
    })
  })
})
