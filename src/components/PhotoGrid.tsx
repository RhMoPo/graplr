import React from 'react'
import { View, Image, Text, Pressable, StyleSheet, ActivityIndicator } from 'react-native'
import { ProfilePhoto } from '../types/database'

const MAX_PHOTOS = 6

interface PhotoGridProps {
  photos: ProfilePhoto[]
  isUploading: boolean
  onAddPhoto: (position: number) => void
  onDeletePhoto: (photoId: string, position: number) => void
}

export default function PhotoGrid({ photos, isUploading, onAddPhoto, onDeletePhoto }: PhotoGridProps) {
  const photoMap = new Map(photos.map((p) => [p.position, p]))
  const slots = Array.from({ length: MAX_PHOTOS }, (_, i) => i)

  return (
    <View style={styles.grid}>
      {slots.map((position) => {
        const photo = photoMap.get(position)
        return (
          <View key={position} style={styles.slot}>
            {photo ? (
              <Pressable style={styles.photoWrapper} onPress={() => onDeletePhoto(photo.id, position)}>
                <Image source={{ uri: photo.photo_url }} style={styles.photo} />
                <View style={styles.deleteBadge}>
                  <Text style={styles.deleteBadgeText}>x</Text>
                </View>
                {position === 0 && (
                  <View style={styles.primaryBadge}>
                    <Text style={styles.primaryBadgeText}>Main</Text>
                  </View>
                )}
              </Pressable>
            ) : (
              <Pressable
                style={styles.emptySlot}
                onPress={() => onAddPhoto(position)}
                disabled={isUploading}
              >
                {isUploading ? (
                  <ActivityIndicator color="#E85D2C" />
                ) : (
                  <Text style={styles.addText}>+</Text>
                )}
              </Pressable>
            )}
          </View>
        )
      })}
    </View>
  )
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  slot: {
    width: '31%',
    aspectRatio: 0.75,
  },
  photoWrapper: {
    flex: 1,
    borderRadius: 12,
    overflow: 'hidden',
  },
  photo: {
    flex: 1,
    resizeMode: 'cover',
  },
  deleteBadge: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  deleteBadgeText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  primaryBadge: {
    position: 'absolute',
    bottom: 4,
    left: 4,
    backgroundColor: '#E85D2C',
    borderRadius: 8,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  primaryBadgeText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  emptySlot: {
    flex: 1,
    borderRadius: 12,
    backgroundColor: '#1A1A1A',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#2A2A2A',
    borderStyle: 'dashed',
  },
  addText: {
    fontSize: 28,
    color: '#9CA3AF',
  },
})
