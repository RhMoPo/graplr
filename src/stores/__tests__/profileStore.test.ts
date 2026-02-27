import { useProfileStore } from '../profileStore'
import { resetMocks } from '../../test/mocks/supabase'
import { createProfile } from '../../test/factories'

jest.mock('../../services/profileService', () => ({
  profileService: {
    getMyProfile: jest.fn(),
    update: jest.fn(),
  },
}))

import { profileService } from '../../services/profileService'

const mockProfileService = profileService as jest.Mocked<typeof profileService>

beforeEach(() => {
  resetMocks()
  useProfileStore.setState({ profile: null, isLoading: false, error: null })
  jest.clearAllMocks()
})

describe('profileStore', () => {
  describe('fetchProfile', () => {
    it('fetches and sets profile', async () => {
      const profile = createProfile({ id: 'user-1' })
      mockProfileService.getMyProfile.mockResolvedValue(profile)

      await useProfileStore.getState().fetchProfile()

      const state = useProfileStore.getState()
      expect(mockProfileService.getMyProfile).toHaveBeenCalled()
      expect(state.profile).toEqual(profile)
      expect(state.isLoading).toBe(false)
      expect(state.error).toBeNull()
    })

    it('sets error on failure', async () => {
      mockProfileService.getMyProfile.mockRejectedValue(new Error('Network error'))

      await useProfileStore.getState().fetchProfile()

      const state = useProfileStore.getState()
      expect(state.error).toBe('Network error')
      expect(state.isLoading).toBe(false)
      expect(state.profile).toBeNull()
    })
  })

  describe('updateProfile', () => {
    it('calls profileService.update with correct id and data, updates store profile on success', async () => {
      const profile = createProfile({ id: 'user-1', display_name: 'Old Name' })
      useProfileStore.setState({ profile })

      const updatedProfile = { ...profile, display_name: 'New Name' }
      mockProfileService.update.mockResolvedValue(updatedProfile)

      await useProfileStore.getState().updateProfile({ display_name: 'New Name' })

      expect(mockProfileService.update).toHaveBeenCalledWith('user-1', { display_name: 'New Name' })
      const state = useProfileStore.getState()
      expect(state.profile?.display_name).toBe('New Name')
      expect(state.isLoading).toBe(false)
      expect(state.error).toBeNull()
    })

    it('does nothing when profile is null', async () => {
      useProfileStore.setState({ profile: null })

      await useProfileStore.getState().updateProfile({ display_name: 'New Name' })

      expect(mockProfileService.update).not.toHaveBeenCalled()
      const state = useProfileStore.getState()
      expect(state.isLoading).toBe(false)
      expect(state.error).toBeNull()
    })

    it('sets error and isLoading=false on failure', async () => {
      const profile = createProfile({ id: 'user-1' })
      useProfileStore.setState({ profile })

      mockProfileService.update.mockRejectedValue(new Error('Update failed'))

      await useProfileStore.getState().updateProfile({ display_name: 'New Name' })

      const state = useProfileStore.getState()
      expect(state.error).toBe('Update failed')
      expect(state.isLoading).toBe(false)
    })
  })

})
