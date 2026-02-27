import React from 'react'
import { View, Text, StyleSheet } from 'react-native'
import { Profile, ProfilePhoto } from '../types/database'
import { WEIGHT_CLASS_LABELS } from '../constants'
import BeltBadge from './BeltBadge'
import PhotoCarousel from './PhotoCarousel'

interface FighterCardProps {
  profile: Profile
  photos?: ProfilePhoto[]
  distance?: number
}

export default function FighterCard({ profile, photos, distance }: FighterCardProps) {
  return (
    <View style={styles.card}>
      <PhotoCarousel
        photos={photos ?? []}
        avatarUrl={profile.avatar_url}
        displayName={profile.display_name}
      />
      <View style={styles.info}>
        <Text style={styles.name}>{profile.display_name}</Text>
        <View style={styles.row}>
          <BeltBadge belt={profile.belt} stripes={profile.stripes} />
          {distance !== undefined && (
            <Text style={styles.distance}>{Math.round(distance)} km</Text>
          )}
        </View>
        <Text style={styles.weightClass}>
          {WEIGHT_CLASS_LABELS[profile.weight_class]}
        </Text>
        {profile.home_gym && (
          <Text style={styles.gym}>{profile.home_gym}</Text>
        )}
        {profile.bio && (
          <Text style={styles.bio} numberOfLines={2}>
            {profile.bio}
          </Text>
        )}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#1A1A1A',
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  info: {
    padding: 16,
    gap: 8,
  },
  name: {
    fontSize: 24,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  distance: {
    fontSize: 14,
    color: '#9CA3AF',
  },
  weightClass: {
    fontSize: 14,
    color: '#9CA3AF',
  },
  gym: {
    fontSize: 14,
    color: '#9CA3AF',
  },
  bio: {
    fontSize: 14,
    color: '#9CA3AF',
    lineHeight: 20,
  },
})
