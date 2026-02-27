export type WeightClass = 'rooster' | 'light_feather' | 'feather' | 'light' | 'middle' | 'medium_heavy' | 'heavy' | 'super_heavy' | 'ultra_heavy'
export type Belt = 'white' | 'blue' | 'purple' | 'brown' | 'black'
export type GiPreference = 'gi' | 'nogi' | 'both'
export type SwipeDirection = 'left' | 'right'

export interface Profile {
  id: string
  display_name: string
  avatar_url: string | null
  weight_class: WeightClass
  belt: Belt
  stripes: number
  gi_preference: GiPreference
  home_gym: string | null
  location_lat: number
  location_lng: number
  location_city: string
  bio: string | null
  date_of_birth: string
  created_at: string
  updated_at: string
}

export interface FilterPreferences {
  user_id: string
  min_weight_class: WeightClass
  max_weight_class: WeightClass
  min_belt: Belt
  max_belt: Belt
  gi_preference: GiPreference
  max_distance_km: number
}

export interface Swipe {
  id: string
  swiper_id: string
  swiped_id: string
  direction: SwipeDirection
  created_at: string
}

export interface Match {
  id: string
  user1_id: string
  user2_id: string
  created_at: string
}

export interface Message {
  id: string
  match_id: string
  sender_id: string
  content: string
  created_at: string
  read_at: string | null
}

export interface ProfilePhoto {
  id: string
  user_id: string
  photo_url: string
  position: number
  created_at: string
}

export type ProfilePhotoInsert = Omit<ProfilePhoto, 'id' | 'created_at'>

export interface PushToken {
  id: string
  user_id: string
  token: string
  platform: 'ios' | 'android'
  created_at: string
}

export interface BlockedUser {
  id: string
  blocker_id: string
  blocked_id: string
  created_at: string
}

export interface Report {
  id: string
  reporter_id: string
  reported_id: string
  reason: string
  details: string | null
  created_at: string
}

export type ProfileInsert = Omit<Profile, 'created_at' | 'updated_at'>
export type ProfileUpdate = Partial<Omit<Profile, 'id' | 'created_at' | 'updated_at'>>
export type SwipeInsert = Pick<Swipe, 'swiper_id' | 'swiped_id' | 'direction'>
export type MessageInsert = Pick<Message, 'match_id' | 'sender_id' | 'content'>
