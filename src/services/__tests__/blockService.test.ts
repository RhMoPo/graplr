import { blockService } from '../blockService'
import { mockSupabase, setMockResult, resetMocks } from '../../test/mocks/supabase'

beforeEach(() => {
  resetMocks()
})

describe('blockService', () => {
  describe('blockUser', () => {
    it('calls supabase insert with correct blocker and blocked ids', async () => {
      setMockResult(null)

      await blockService.blockUser('blocker-1', 'blocked-2')

      expect(mockSupabase.from).toHaveBeenCalledWith('blocked_users')
      const builder = mockSupabase.from.mock.results[0].value
      expect(builder.insert).toHaveBeenCalledWith({
        blocker_id: 'blocker-1',
        blocked_id: 'blocked-2',
      })
    })

    it('throws when supabase returns an error', async () => {
      setMockResult(null, new Error('insert failed'))

      await expect(blockService.blockUser('blocker-1', 'blocked-2')).rejects.toThrow('insert failed')
    })
  })

  describe('unblockUser', () => {
    it('calls supabase delete with correct blocker and blocked ids', async () => {
      setMockResult(null)

      await blockService.unblockUser('blocker-1', 'blocked-2')

      expect(mockSupabase.from).toHaveBeenCalledWith('blocked_users')
      const builder = mockSupabase.from.mock.results[0].value
      expect(builder.delete).toHaveBeenCalled()
      expect(builder.eq).toHaveBeenCalledWith('blocker_id', 'blocker-1')
      expect(builder.eq).toHaveBeenCalledWith('blocked_id', 'blocked-2')
    })

    it('throws when supabase returns an error', async () => {
      setMockResult(null, new Error('delete failed'))

      await expect(blockService.unblockUser('blocker-1', 'blocked-2')).rejects.toThrow('delete failed')
    })
  })

  describe('getBlockedUsers', () => {
    it('returns array of blocked user ids', async () => {
      setMockResult([
        { blocked_id: 'user-a' },
        { blocked_id: 'user-b' },
      ])

      const result = await blockService.getBlockedUsers('blocker-1')

      expect(mockSupabase.from).toHaveBeenCalledWith('blocked_users')
      const builder = mockSupabase.from.mock.results[0].value
      expect(builder.select).toHaveBeenCalledWith('blocked_id')
      expect(builder.eq).toHaveBeenCalledWith('blocker_id', 'blocker-1')
      expect(result).toEqual(['user-a', 'user-b'])
    })

    it('returns empty array when no blocked users', async () => {
      setMockResult(null)

      const result = await blockService.getBlockedUsers('blocker-1')

      expect(result).toEqual([])
    })

    it('throws when supabase returns an error', async () => {
      setMockResult(null, new Error('select failed'))

      await expect(blockService.getBlockedUsers('blocker-1')).rejects.toThrow('select failed')
    })
  })
})
