import { swipeService } from '../swipeService'
import { mockSupabase, setMockResult, setMockRpcResult, resetMocks } from '../../test/mocks/supabase'
import { createProfile, createSwipe } from '../../test/factories'

beforeEach(() => {
  resetMocks()
})

describe('swipeService', () => {
  describe('getSwipeStack', () => {
    it('calls rpc with correct function name and params', async () => {
      const profiles = [createProfile(), createProfile()]
      setMockRpcResult(profiles)

      const result = await swipeService.getSwipeStack('user-123', 10)

      expect(mockSupabase.rpc).toHaveBeenCalledWith('get_swipe_stack', {
        p_user_id: 'user-123',
        p_limit: 10,
      })
      expect(result).toEqual(profiles)
    })

    it('uses default limit of 20', async () => {
      setMockRpcResult([])

      await swipeService.getSwipeStack('user-123')

      expect(mockSupabase.rpc).toHaveBeenCalledWith('get_swipe_stack', {
        p_user_id: 'user-123',
        p_limit: 20,
      })
    })

    it('returns empty array when rpc returns null', async () => {
      setMockRpcResult(null)

      const result = await swipeService.getSwipeStack('user-123')

      expect(result).toEqual([])
    })
  })

  describe('recordSwipe', () => {
    it('inserts swipe record', async () => {
      const swipe = createSwipe({
        swiper_id: '11111111-1111-4000-8000-000000000001',
        swiped_id: '22222222-2222-4000-8000-000000000002',
        direction: 'left',
      })
      setMockResult(swipe)

      const result = await swipeService.recordSwipe(
        '11111111-1111-4000-8000-000000000001',
        '22222222-2222-4000-8000-000000000002',
        'left',
      )

      expect(mockSupabase.from).toHaveBeenCalledWith('swipes')
      const builder = mockSupabase.from.mock.results[0].value
      expect(builder.insert).toHaveBeenCalledWith({
        swiper_id: '11111111-1111-4000-8000-000000000001',
        swiped_id: '22222222-2222-4000-8000-000000000002',
        direction: 'left',
      })
      expect(result.swipe).toEqual(swipe)
      expect(result.isMatch).toBe(false)
    })

    it('returns isMatch true when mutual swipe exists', async () => {
      const swipe = createSwipe({
        swiper_id: '11111111-1111-4000-8000-000000000001',
        swiped_id: '22222222-2222-4000-8000-000000000002',
        direction: 'right',
      })
      // First call: insert swipe
      setMockResult(swipe)

      // For the match check, we need the second from() call to return match data
      // We set up mockSupabase.from to return a builder that resolves to match data
      // on the second call
      let callCount = 0
      mockSupabase.from.mockImplementation((_table: string) => {
        callCount++
        const builder: any = {
          select: jest.fn().mockReturnThis(),
          insert: jest.fn().mockReturnThis(),
          eq: jest.fn().mockReturnThis(),
          or: jest.fn().mockReturnThis(),
          order: jest.fn().mockReturnThis(),
          limit: jest.fn().mockReturnThis(),
          single: jest.fn(() => {
            if (callCount === 1) {
              return Promise.resolve({ data: swipe, error: null })
            }
            return Promise.resolve({ data: null, error: null })
          }),
        }
        // Make the builder thenable
        Object.defineProperty(builder, 'then', {
          value: (onFulfilled?: any, onRejected?: any) => {
            if (callCount === 1) {
              return Promise.resolve({ data: swipe, error: null }).then(onFulfilled, onRejected)
            }
            // Second call: match check - return array with a match
            return Promise.resolve({ data: [{ id: 'match-1' }], error: null }).then(onFulfilled, onRejected)
          },
          writable: true,
          configurable: true,
        })
        return builder
      })

      const result = await swipeService.recordSwipe(
        '11111111-1111-4000-8000-000000000001',
        '22222222-2222-4000-8000-000000000002',
        'right',
      )

      expect(result.isMatch).toBe(true)
    })

    it('rejects invalid direction with Zod validation', async () => {
      await expect(
        swipeService.recordSwipe(
          '11111111-1111-4000-8000-000000000001',
          '22222222-2222-4000-8000-000000000002',
          'up' as any,
        ),
      ).rejects.toThrow()
    })

    it('rejects invalid UUID with Zod validation', async () => {
      await expect(
        swipeService.recordSwipe('not-a-uuid', '22222222-2222-4000-8000-000000000002', 'right'),
      ).rejects.toThrow()
    })
  })
})
