import { reportService } from '../reportService'
import { mockSupabase, setMockResult, resetMocks } from '../../test/mocks/supabase'

beforeEach(() => {
  resetMocks()
})

describe('reportService', () => {
  describe('submitReport', () => {
    it('inserts report with correct data', async () => {
      setMockResult(null)

      await reportService.submitReport('reporter-1', 'reported-2', 'Spam', 'Sent spam messages')

      expect(mockSupabase.from).toHaveBeenCalledWith('reports')
      const builder = mockSupabase.from.mock.results[0].value
      expect(builder.insert).toHaveBeenCalledWith({
        reporter_id: 'reporter-1',
        reported_id: 'reported-2',
        reason: 'Spam',
        details: 'Sent spam messages',
      })
    })

    it('sets details to null when not provided', async () => {
      setMockResult(null)

      await reportService.submitReport('reporter-1', 'reported-2', 'Inappropriate')

      const builder = mockSupabase.from.mock.results[0].value
      expect(builder.insert).toHaveBeenCalledWith({
        reporter_id: 'reporter-1',
        reported_id: 'reported-2',
        reason: 'Inappropriate',
        details: null,
      })
    })

    it('throws when supabase returns an error', async () => {
      setMockResult(null, new Error('insert failed'))

      await expect(
        reportService.submitReport('reporter-1', 'reported-2', 'Spam'),
      ).rejects.toThrow('insert failed')
    })
  })
})
