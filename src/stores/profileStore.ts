import { create } from 'zustand'
import { Profile, ProfileUpdate } from '../types/database'
import { profileService } from '../services/profileService'

interface ProfileState {
  profile: Profile | null
  isLoading: boolean
  error: string | null
  fetchProfile: () => Promise<void>
  updateProfile: (data: ProfileUpdate) => Promise<void>
  uploadAvatar: (imageUri: string) => Promise<void>
}

export const useProfileStore = create<ProfileState>((set, get) => ({
  profile: null,
  isLoading: false,
  error: null,

  fetchProfile: async () => {
    set({ isLoading: true, error: null })
    try {
      const profile = await profileService.getMyProfile()
      set({ profile, isLoading: false })
    } catch (error: any) {
      set({ error: error.message, isLoading: false })
    }
  },

  updateProfile: async (data: ProfileUpdate) => {
    const { profile } = get()
    if (!profile) return
    set({ isLoading: true, error: null })
    try {
      const updated = await profileService.update(profile.id, data)
      set({ profile: updated, isLoading: false })
    } catch (error: any) {
      set({ error: error.message, isLoading: false })
    }
  },

  uploadAvatar: async (imageUri: string) => {
    const { profile } = get()
    if (!profile) return
    set({ isLoading: true, error: null })
    try {
      const avatarUrl = await profileService.uploadAvatar(profile.id, imageUri)
      set({
        profile: { ...profile, avatar_url: avatarUrl },
        isLoading: false,
      })
    } catch (error: any) {
      set({ error: error.message, isLoading: false })
    }
  },
}))
