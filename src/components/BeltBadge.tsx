import React from 'react'
import { View, Text, StyleSheet } from 'react-native'
import { Belt } from '../types/database'
import { BELT_COLORS } from '../constants'

interface BeltBadgeProps {
  belt: Belt
  stripes?: number
}

export default function BeltBadge({ belt, stripes = 0 }: BeltBadgeProps) {
  const bgColor = BELT_COLORS[belt]
  const textColor = belt === 'white' ? '#1A1A1A' : '#FFFFFF'

  return (
    <View style={[styles.badge, { backgroundColor: bgColor }]}>
      <Text style={[styles.text, { color: textColor }]}>
        {belt.charAt(0).toUpperCase() + belt.slice(1)}
      </Text>
      {stripes > 0 && (
        <View style={styles.stripes}>
          {Array.from({ length: stripes }).map((_, i) => (
            <View key={i} style={[styles.stripe, { backgroundColor: textColor }]} />
          ))}
        </View>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 6,
  },
  text: {
    fontSize: 12,
    fontWeight: '600',
  },
  stripes: {
    flexDirection: 'row',
    gap: 2,
  },
  stripe: {
    width: 2,
    height: 10,
    borderRadius: 1,
  },
})
