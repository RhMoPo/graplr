import { photoService } from '../photoService'
import { mockSupabase, setMockResult, resetMocks } from '../../test/mocks/supabase'
import { createProfilePhoto } from '../../test/factories'

beforeEach(() => {
  resetMocks()
})

describe('photoService', () => {
  describe('getPhotos', () => {
    it('queries profile_photos table with correct user_id', async () => {
      const photos = [
        createProfilePhoto({ user_id: 'user-123', position: 0 }),
        createProfilePhoto({ user_id: 'user-123', position: 1 }),
      ]
      setMockResult(photos)

      const result = await photoService.getPhotos('user-123')

      expect(mockSupabase.from).toHaveBeenCalledWith('profile_photos')
      const builder = mockSupabase.from.mock.results[0].value
      expect(builder.select).toHaveBeenCalledWith('*')
      expect(builder.eq).toHaveBeenCalledWith('user_id', 'user-123')
      expect(builder.order).toHaveBeenCalledWith('position', { ascending: true })
      expect(result).toEqual(photos)
    })

    it('returns empty array when no photos found', async () => {
      setMockResult(null)

      const result = await photoService.getPhotos('user-123')

      expect(result).toEqual([])
    })

    it('throws on error', async () => {
      setMockResult(null, new Error('Database error'))

      await expect(photoService.getPhotos('bad-id')).rejects.toThrow('Database error')
    })
  })

  describe('addPhoto', () => {
    it('uploads image and upserts photo record', async () => {
      const photo = createProfilePhoto({ user_id: 'user-123', position: 1 })
      setMockResult(photo)

      // Mock fetch for blob conversion
      const mockBlob = new Blob(['image data'])
      global.fetch = jest.fn(() =>
        Promise.resolve({ blob: () => Promise.resolve(mockBlob) } as Response)
      )

      const result = await photoService.addPhoto('user-123', 'file:///photo.jpg', 1)

      expect(mockSupabase.storage.from).toHaveBeenCalledWith('avatars')
      expect(mockSupabase.from).toHaveBeenCalledWith('profile_photos')
      const builder = mockSupabase.from.mock.results[0].value
      expect(builder.upsert).toHaveBeenCalledWith(
        { user_id: 'user-123', photo_url: 'https://example.com/avatar.jpg', position: 1 },
        { onConflict: 'user_id,position' }
      )
      expect(builder.select).toHaveBeenCalled()
      expect(builder.single).toHaveBeenCalled()
      expect(result).toEqual(photo)
    })

    it('updates avatar_url on profile when position is 0', async () => {
      const photo = createProfilePhoto({ user_id: 'user-123', position: 0 })
      setMockResult(photo)

      global.fetch = jest.fn(() =>
        Promise.resolve({ blob: () => Promise.resolve(new Blob(['data'])) } as Response)
      )

      await photoService.addPhoto('user-123', 'file:///photo.jpg', 0)

      // Second call to from() should be for 'profiles' to update avatar_url
      expect(mockSupabase.from).toHaveBeenCalledWith('profiles')
    })
  })

  describe('deletePhoto', () => {
    it('deletes storage files and DB record', async () => {
      setMockResult(null)

      await photoService.deletePhoto('user-123', 'photo-456', 2)

      expect(mockSupabase.storage.from).toHaveBeenCalledWith('avatars')
      expect(mockSupabase.from).toHaveBeenCalledWith('profile_photos')
      const builder = mockSupabase.from.mock.results[0].value
      expect(builder.delete).toHaveBeenCalled()
      expect(builder.eq).toHaveBeenCalledWith('id', 'photo-456')
    })

    it('throws on delete error', async () => {
      setMockResult(null, new Error('Delete failed'))

      await expect(
        photoService.deletePhoto('user-123', 'photo-456', 2)
      ).rejects.toThrow('Delete failed')
    })
  })
})
