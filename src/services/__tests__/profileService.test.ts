import { profileService } from '../profileService'
import { mockSupabase, setMockResult, resetMocks } from '../../test/mocks/supabase'
import { createProfile, createFilterPreferences } from '../../test/factories'

beforeEach(() => {
  resetMocks()
})

describe('profileService', () => {
  describe('getById', () => {
    it('queries profiles table with correct id', async () => {
      const profile = createProfile({ id: 'user-123' })
      setMockResult(profile)

      const result = await profileService.getById('user-123')

      expect(mockSupabase.from).toHaveBeenCalledWith('profiles')
      const builder = mockSupabase.from.mock.results[0].value
      expect(builder.select).toHaveBeenCalledWith('*')
      expect(builder.eq).toHaveBeenCalledWith('id', 'user-123')
      expect(builder.single).toHaveBeenCalled()
      expect(result).toEqual(profile)
    })

    it('throws on error', async () => {
      setMockResult(null, new Error('Not found'))

      await expect(profileService.getById('bad-id')).rejects.toThrow('Not found')
    })
  })

  describe('create', () => {
    it('inserts profile data', async () => {
      const profile = createProfile()
      const { created_at, updated_at, ...insertData } = profile
      setMockResult(profile)

      const result = await profileService.create(insertData)

      expect(mockSupabase.from).toHaveBeenCalledWith('profiles')
      const builder = mockSupabase.from.mock.results[0].value
      expect(builder.insert).toHaveBeenCalledWith(insertData)
      expect(builder.select).toHaveBeenCalled()
      expect(builder.single).toHaveBeenCalled()
      expect(result).toEqual(profile)
    })
  })

  describe('update', () => {
    it('updates profile with correct id and data', async () => {
      const profile = createProfile({ id: 'user-123', display_name: 'Updated Name' })
      const updates = { display_name: 'Updated Name' }
      setMockResult(profile)

      const result = await profileService.update('user-123', updates)

      expect(mockSupabase.from).toHaveBeenCalledWith('profiles')
      const builder = mockSupabase.from.mock.results[0].value
      expect(builder.update).toHaveBeenCalledWith(updates)
      expect(builder.eq).toHaveBeenCalledWith('id', 'user-123')
      expect(builder.select).toHaveBeenCalled()
      expect(builder.single).toHaveBeenCalled()
      expect(result).toEqual(profile)
    })
  })

  describe('getFilterPreferences', () => {
    it('queries filter_preferences with correct user_id', async () => {
      const prefs = createFilterPreferences({ user_id: 'user-123' })
      setMockResult(prefs)

      const result = await profileService.getFilterPreferences('user-123')

      expect(mockSupabase.from).toHaveBeenCalledWith('filter_preferences')
      const builder = mockSupabase.from.mock.results[0].value
      expect(builder.select).toHaveBeenCalledWith('*')
      expect(builder.eq).toHaveBeenCalledWith('user_id', 'user-123')
      expect(builder.single).toHaveBeenCalled()
      expect(result).toEqual(prefs)
    })

    it('returns null when no preferences found (PGRST116)', async () => {
      setMockResult(null, { code: 'PGRST116', message: 'no rows' })

      const result = await profileService.getFilterPreferences('user-123')

      expect(result).toBeNull()
    })
  })
})
