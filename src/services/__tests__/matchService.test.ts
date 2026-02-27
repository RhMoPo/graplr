import { matchService } from '../matchService'
import { mockSupabase, resetMocks, mockChannel } from '../../test/mocks/supabase'
import { createMatch, createProfile, createMessage } from '../../test/factories'

beforeEach(() => {
  resetMocks()
})

describe('matchService', () => {
  describe('getMatches', () => {
    it('queries matches for user and assembles details', async () => {
      const userId = 'user-1'
      const opponentId = 'user-2'
      const match = createMatch({ user1_id: userId, user2_id: opponentId })
      const opponent = createProfile({ id: opponentId })
      const message = createMessage({ match_id: match.id, sender_id: opponentId })

      // The service calls from('matches'), from('profiles'), from('messages')
      let callIndex = 0
      mockSupabase.from.mockImplementation((_table: string) => {
        callIndex++
        const builder: any = {
          select: jest.fn().mockReturnThis(),
          eq: jest.fn().mockReturnThis(),
          or: jest.fn().mockReturnThis(),
          in: jest.fn().mockReturnThis(),
          order: jest.fn().mockReturnThis(),
          limit: jest.fn().mockReturnThis(),
          range: jest.fn().mockReturnThis(),
          single: jest.fn(),
        }
        const currentIndex = callIndex
        Object.defineProperty(builder, 'then', {
          value: (onFulfilled?: any, onRejected?: any) => {
            let result: any
            if (currentIndex === 1) {
              result = { data: [match], error: null }
            } else if (currentIndex === 2) {
              result = { data: [opponent], error: null }
            } else {
              result = { data: [message], error: null }
            }
            return Promise.resolve(result).then(onFulfilled, onRejected)
          },
          writable: true,
          configurable: true,
        })
        return builder
      })

      const result = await matchService.getMatches(userId)

      expect(result).toHaveLength(1)
      expect(result[0].opponent).toEqual(opponent)
      expect(result[0].lastMessage).toEqual(message)
    })

    it('returns empty array when no matches found', async () => {
      mockSupabase.from.mockImplementation(() => {
        const builder: any = {
          select: jest.fn().mockReturnThis(),
          or: jest.fn().mockReturnThis(),
          order: jest.fn().mockReturnThis(),
        }
        Object.defineProperty(builder, 'then', {
          value: (onFulfilled?: any, onRejected?: any) => {
            return Promise.resolve({ data: [], error: null }).then(onFulfilled, onRejected)
          },
          writable: true,
          configurable: true,
        })
        return builder
      })

      const result = await matchService.getMatches('user-1')

      expect(result).toEqual([])
    })
  })

  describe('subscribeToNewMatches', () => {
    it('sets up realtime channel for matches', () => {
      const callback = jest.fn()

      matchService.subscribeToNewMatches('user-1', callback)

      expect(mockSupabase.channel).toHaveBeenCalledWith('matches:user-1')
      expect(mockChannel.on).toHaveBeenCalledTimes(2)
      expect(mockChannel.subscribe).toHaveBeenCalled()

      // Verify the first .on() call filters on user1_id
      const firstOnCall = mockChannel.on.mock.calls[0]
      expect(firstOnCall[0]).toBe('postgres_changes')
      expect(firstOnCall[1]).toEqual({
        event: 'INSERT',
        schema: 'public',
        table: 'matches',
        filter: 'user1_id=eq.user-1',
      })

      // Verify the second .on() call filters on user2_id
      const secondOnCall = mockChannel.on.mock.calls[1]
      expect(secondOnCall[1]).toEqual({
        event: 'INSERT',
        schema: 'public',
        table: 'matches',
        filter: 'user2_id=eq.user-1',
      })
    })
  })

  describe('unmatch', () => {
    it('calls supabase delete on matches table with match id', async () => {
      const matchId = 'match-123'
      const mockEq = jest.fn()
      const mockDelete = jest.fn().mockReturnValue({ eq: mockEq })

      mockSupabase.from.mockReturnValue({
        delete: mockDelete,
      } as any)

      Object.defineProperty(mockEq.mockReturnValue({}), 'then', {
        value: (onFulfilled?: any, onRejected?: any) => {
          return Promise.resolve({ error: null }).then(onFulfilled, onRejected)
        },
        writable: true,
        configurable: true,
      })

      // Re-mock with proper thenable chain
      const eqResult: any = {}
      Object.defineProperty(eqResult, 'then', {
        value: (onFulfilled?: any, onRejected?: any) => {
          return Promise.resolve({ error: null }).then(onFulfilled, onRejected)
        },
        writable: true,
        configurable: true,
      })
      mockEq.mockReturnValue(eqResult)

      await matchService.unmatch(matchId)

      expect(mockSupabase.from).toHaveBeenCalledWith('matches')
      expect(mockDelete).toHaveBeenCalled()
      expect(mockEq).toHaveBeenCalledWith('id', matchId)
    })

    it('throws when supabase returns an error', async () => {
      const mockEq = jest.fn()
      const mockDelete = jest.fn().mockReturnValue({ eq: mockEq })

      mockSupabase.from.mockReturnValue({
        delete: mockDelete,
      } as any)

      const eqResult: any = {}
      Object.defineProperty(eqResult, 'then', {
        value: (onFulfilled?: any, onRejected?: any) => {
          return Promise.resolve({ error: new Error('delete failed') }).then(onFulfilled, onRejected)
        },
        writable: true,
        configurable: true,
      })
      mockEq.mockReturnValue(eqResult)

      await expect(matchService.unmatch('match-123')).rejects.toThrow('delete failed')
    })
  })

  describe('unsubscribeFromMatches', () => {
    it('removes the channel', () => {
      const channel = {} as any

      matchService.unsubscribeFromMatches(channel)

      expect(mockSupabase.removeChannel).toHaveBeenCalledWith(channel)
    })
  })
})
