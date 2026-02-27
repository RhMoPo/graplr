import React from 'react'
import { View, Text, Image, StyleSheet } from 'react-native'
import { Profile } from '../types/database'
import { WEIGHT_CLASS_LABELS } from '../constants'
import BeltBadge from './BeltBadge'

interface FighterCardProps {
  profile: Profile
  distance?: number
}

export default function FighterCard({ profile, distance }: FighterCardProps) {
  return (
    <View style={styles.card}>
      {profile.avatar_url ? (
        <Image source={{ uri: profile.avatar_url }} style={styles.photo} />
      ) : (
        <View style={styles.photoPlaceholder}>
          <Text style={styles.placeholderIcon}>?</Text>
        </View>
      )}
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
  photo: {
    width: '100%',
    height: 360,
    resizeMode: 'cover',
  },
  photoPlaceholder: {
    width: '100%',
    height: 360,
    backgroundColor: '#2A2A2A',
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderIcon: {
    fontSize: 64,
    color: '#9CA3AF',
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
