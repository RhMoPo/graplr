import React, { useState } from 'react'
import { View, Image, Text, StyleSheet, Dimensions, FlatList } from 'react-native'
import { ProfilePhoto } from '../types/database'

const SCREEN_WIDTH = Dimensions.get('window').width

interface PhotoCarouselProps {
  photos: ProfilePhoto[]
  avatarUrl: string | null
  displayName: string
  height?: number
}

export default function PhotoCarousel({ photos, avatarUrl, displayName, height = 360 }: PhotoCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0)

  // Fall back to single avatar if no photos
  const imageUrls = photos.length > 0
    ? photos.map((p) => p.photo_url)
    : avatarUrl
      ? [avatarUrl]
      : []

  if (imageUrls.length === 0) {
    return (
      <View style={[styles.placeholder, { height }]}>
        <Text style={styles.placeholderText}>
          {displayName.charAt(0).toUpperCase()}
        </Text>
      </View>
    )
  }

  if (imageUrls.length === 1) {
    return <Image source={{ uri: imageUrls[0] }} style={[styles.photo, { height }]} />
  }

  const cardWidth = SCREEN_WIDTH - 32 // account for card padding

  return (
    <View style={{ height }}>
      <FlatList
        data={imageUrls}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        keyExtractor={(_, i) => String(i)}
        onMomentumScrollEnd={(e) => {
          const index = Math.round(e.nativeEvent.contentOffset.x / cardWidth)
          setActiveIndex(index)
        }}
        renderItem={({ item }) => (
          <Image source={{ uri: item }} style={[styles.photo, { width: cardWidth, height }]} />
        )}
      />
      <View style={styles.dots}>
        {imageUrls.map((_, i) => (
          <View key={i} style={[styles.dot, i === activeIndex && styles.dotActive]} />
        ))}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  photo: {
    width: '100%',
    resizeMode: 'cover',
  },
  placeholder: {
    width: '100%',
    backgroundColor: '#2A2A2A',
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderText: {
    fontSize: 64,
    color: '#9CA3AF',
  },
  dots: {
    position: 'absolute',
    bottom: 12,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 6,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.4)',
  },
  dotActive: {
    backgroundColor: '#FFFFFF',
  },
})
