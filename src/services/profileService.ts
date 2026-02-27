import { Profile, ProfileInsert, ProfileUpdate, FilterPreferences } from '../types/database'
import { supabase } from '../lib/supabase'

export const profileService = {
  getById: async (id: string): Promise<Profile | null> => {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', id)
      .single()
    if (error) throw error
    return data
  },

  getMyProfile: async (): Promise<Profile | null> => {
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError) throw authError
    if (!user) return null

    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single()
    if (error) {
      if (error.code === 'PGRST116') return null // no rows found
      throw error
    }
    return data
  },

  create: async (profile: ProfileInsert): Promise<Profile> => {
    const { data, error } = await supabase
      .from('profiles')
      .insert(profile)
      .select()
      .single()
    if (error) throw error
    return data
  },

  update: async (id: string, updates: ProfileUpdate): Promise<Profile> => {
    const { data, error } = await supabase
      .from('profiles')
      .update(updates)
      .eq('id', id)
      .select()
      .single()
    if (error) throw error
    return data
  },

  uploadAvatar: async (userId: string, uri: string): Promise<string> => {
    const ext = uri.split('.').pop() ?? 'jpg'
    const filePath = `${userId}/avatar.${ext}`

    const response = await fetch(uri)
    const blob = await response.blob()

    const { error: uploadError } = await supabase.storage
      .from('avatars')
      .upload(filePath, blob, { upsert: true, contentType: `image/${ext}` })
    if (uploadError) throw uploadError

    const { data: { publicUrl } } = supabase.storage
      .from('avatars')
      .getPublicUrl(filePath)

    await profileService.update(userId, { avatar_url: publicUrl })

    return publicUrl
  },

  getFilterPreferences: async (userId: string): Promise<FilterPreferences | null> => {
    const { data, error } = await supabase
      .from('filter_preferences')
      .select('*')
      .eq('user_id', userId)
      .single()
    if (error) {
      if (error.code === 'PGRST116') return null
      throw error
    }
    return data
  },

  updateFilterPreferences: async (userId: string, prefs: Partial<FilterPreferences>): Promise<FilterPreferences> => {
    const { data, error } = await supabase
      .from('filter_preferences')
      .upsert({ user_id: userId, ...prefs }, { onConflict: 'user_id' })
      .select()
      .single()
    if (error) throw error
    return data
  },
}
