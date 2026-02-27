import {
  Profile,
  ProfilePhoto,
  Match,
  Message,
  Swipe,
  FilterPreferences,
  PushToken,
  BlockedUser,
  Report,
  Belt,
  WeightClass,
  GiPreference,
} from '../types/database'

let counter = 0
function nextId(): string {
  counter++
  const hex = counter.toString(16).padStart(12, '0')
  return `00000000-0000-4000-8000-${hex}`
}

const GYM_NAMES = [
  'Gracie Barra HQ',
  'Alliance Jiu-Jitsu',
  'Atos HQ',
  'Checkmat BJJ',
  'Nova Uniao',
  'Carlson Gracie Team',
  '10th Planet',
  'Renzo Gracie Academy',
]

const DISPLAY_NAMES = [
  'Marcelo Garcia',
  'Roger Gracie',
  'Andre Galvao',
  'Leandro Lo',
  'Buchecha',
  'Bernardo Faria',
  'Gordon Ryan',
  'Ffion Davies',
]

const BELTS: Belt[] = ['white', 'blue', 'purple', 'brown', 'black']
const WEIGHT_CLASSES: WeightClass[] = [
  'rooster', 'light_feather', 'feather', 'light', 'middle',
  'medium_heavy', 'heavy', 'super_heavy', 'ultra_heavy',
]
const GI_PREFS: GiPreference[] = ['gi', 'nogi', 'both']

function pick<T>(arr: T[]): T {
  return arr[counter % arr.length]
}

export function createProfile(overrides?: Partial<Profile>): Profile {
  const id = nextId()
  return {
    id,
    display_name: pick(DISPLAY_NAMES),
    avatar_url: `https://example.com/avatars/${id}.jpg`,
    weight_class: pick(WEIGHT_CLASSES),
    belt: pick(BELTS),
    stripes: counter % 5,
    gi_preference: pick(GI_PREFS),
    home_gym: pick(GYM_NAMES),
    location_lat: 40.7128 + (counter % 10) * 0.01,
    location_lng: -74.006 + (counter % 10) * 0.01,
    location_city: 'New York',
    bio: 'Training BJJ and looking for rolling partners.',
    date_of_birth: '1990-01-15',
    created_at: '2025-01-01T00:00:00Z',
    updated_at: '2025-01-01T00:00:00Z',
    ...overrides,
  }
}

export function createProfilePhoto(overrides?: Partial<ProfilePhoto>): ProfilePhoto {
  const id = nextId()
  return {
    id,
    user_id: nextId(),
    photo_url: `https://example.com/photos/${id}.jpg`,
    position: counter % 6,
    created_at: '2025-01-01T00:00:00Z',
    ...overrides,
  }
}

export function createMatch(overrides?: Partial<Match>): Match {
  return {
    id: nextId(),
    user1_id: nextId(),
    user2_id: nextId(),
    created_at: '2025-01-02T00:00:00Z',
    ...overrides,
  }
}

export function createMessage(overrides?: Partial<Message>): Message {
  return {
    id: nextId(),
    match_id: nextId(),
    sender_id: nextId(),
    content: 'Want to roll this weekend?',
    created_at: '2025-01-03T00:00:00Z',
    read_at: null,
    ...overrides,
  }
}

export function createSwipe(overrides?: Partial<Swipe>): Swipe {
  return {
    id: nextId(),
    swiper_id: nextId(),
    swiped_id: nextId(),
    direction: 'right',
    created_at: '2025-01-04T00:00:00Z',
    ...overrides,
  }
}

export function createPushToken(overrides?: Partial<PushToken>): PushToken {
  return {
    id: nextId(),
    user_id: nextId(),
    token: `ExponentPushToken[${counter.toString(36).padStart(8, '0')}]`,
    platform: counter % 2 === 0 ? 'ios' : 'android',
    created_at: '2025-01-05T00:00:00Z',
    ...overrides,
  }
}

export function createFilterPreferences(
  overrides?: Partial<FilterPreferences>,
): FilterPreferences {
  return {
    user_id: nextId(),
    min_weight_class: 'rooster',
    max_weight_class: 'ultra_heavy',
    min_belt: 'white',
    max_belt: 'black',
    gi_preference: 'both',
    max_distance_km: 50,
    ...overrides,
  }
}

export function createBlockedUser(overrides?: Partial<BlockedUser>): BlockedUser {
  return {
    id: nextId(),
    blocker_id: nextId(),
    blocked_id: nextId(),
    created_at: '2025-01-06T00:00:00Z',
    ...overrides,
  }
}

export function createReport(overrides?: Partial<Report>): Report {
  return {
    id: nextId(),
    reporter_id: nextId(),
    reported_id: nextId(),
    reason: 'Inappropriate behavior',
    details: null,
    created_at: '2025-01-06T00:00:00Z',
    ...overrides,
  }
}
