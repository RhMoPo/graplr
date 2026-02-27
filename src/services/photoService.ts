import { ProfilePhoto } from '../types/database'
import { supabase } from '../lib/supabase'

export const photoService = {
  getPhotos: async (userId: string): Promise<ProfilePhoto[]> => {
    const { data, error } = await supabase
      .from('profile_photos')
      .select('*')
      .eq('user_id', userId)
      .order('position', { ascending: true })
    if (error) throw error
    return data ?? []
  },

  addPhoto: async (userId: string, uri: string, position: number): Promise<ProfilePhoto> => {
    // Upload to storage
    const ext = uri.split('.').pop() ?? 'jpg'
    const filePath = `${userId}/photo_${position}.${ext}`

    const response = await fetch(uri)
    const blob = await response.blob()

    const { error: uploadError } = await supabase.storage
      .from('avatars')
      .upload(filePath, blob, { upsert: true, contentType: `image/${ext}` })
    if (uploadError) throw uploadError

    const { data: { publicUrl } } = supabase.storage
      .from('avatars')
      .getPublicUrl(filePath)

    // Upsert the photo record
    const { data, error } = await supabase
      .from('profile_photos')
      .upsert(
        { user_id: userId, photo_url: publicUrl, position },
        { onConflict: 'user_id,position' }
      )
      .select()
      .single()
    if (error) throw error

    // If position 0, also update avatar_url on profile for backward compat
    if (position === 0) {
      await supabase
        .from('profiles')
        .update({ avatar_url: publicUrl })
        .eq('id', userId)
    }

    return data
  },

  deletePhoto: async (userId: string, photoId: string, position: number): Promise<void> => {
    // Delete storage file
    const extensions = ['jpg', 'jpeg', 'png', 'gif', 'webp']
    for (const ext of extensions) {
      await supabase.storage
        .from('avatars')
        .remove([`${userId}/photo_${position}.${ext}`])
    }

    // Delete DB record
    const { error } = await supabase
      .from('profile_photos')
      .delete()
      .eq('id', photoId)
    if (error) throw error
  },

  reorderPhotos: async (userId: string, photoIds: string[]): Promise<ProfilePhoto[]> => {
    // Update each photo's position
    const updates = photoIds.map((id, index) =>
      supabase
        .from('profile_photos')
        .update({ position: index })
        .eq('id', id)
        .eq('user_id', userId)
    )
    await Promise.all(updates)

    return photoService.getPhotos(userId)
  },
}
