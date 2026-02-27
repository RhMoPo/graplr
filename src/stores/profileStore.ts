import { create } from 'zustand'
import { Profile, ProfileUpdate, ProfilePhoto } from '../types/database'
import { profileService } from '../services/profileService'
import { photoService } from '../services/photoService'

interface ProfileState {
  profile: Profile | null
  photos: ProfilePhoto[]
  isLoading: boolean
  error: string | null
  fetchProfile: () => Promise<void>
  updateProfile: (data: ProfileUpdate) => Promise<void>
  fetchPhotos: () => Promise<void>
  addPhoto: (imageUri: string, position: number) => Promise<void>
  deletePhoto: (photoId: string, position: number) => Promise<void>
  reorderPhotos: (photoIds: string[]) => Promise<void>
}

export const useProfileStore = create<ProfileState>((set, get) => ({
  profile: null,
  photos: [],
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

  fetchPhotos: async () => {
    const { profile } = get()
    if (!profile) return
    set({ isLoading: true, error: null })
    try {
      const photos = await photoService.getPhotos(profile.id)
      set({ photos, isLoading: false })
    } catch (error: any) {
      set({ error: error.message, isLoading: false })
    }
  },

  addPhoto: async (imageUri: string, position: number) => {
    const { profile } = get()
    if (!profile) return
    set({ isLoading: true, error: null })
    try {
      await photoService.addPhoto(profile.id, imageUri, position)
      const photos = await photoService.getPhotos(profile.id)
      set({ photos, isLoading: false })
    } catch (error: any) {
      set({ error: error.message, isLoading: false })
    }
  },

  deletePhoto: async (photoId: string, position: number) => {
    const { profile } = get()
    if (!profile) return
    set({ isLoading: true, error: null })
    try {
      await photoService.deletePhoto(profile.id, photoId, position)
      const photos = await photoService.getPhotos(profile.id)
      set({ photos, isLoading: false })
    } catch (error: any) {
      set({ error: error.message, isLoading: false })
    }
  },

  reorderPhotos: async (photoIds: string[]) => {
    const { profile } = get()
    if (!profile) return
    set({ isLoading: true, error: null })
    try {
      const photos = await photoService.reorderPhotos(profile.id, photoIds)
      set({ photos, isLoading: false })
    } catch (error: any) {
      set({ error: error.message, isLoading: false })
    }
  },
}))
