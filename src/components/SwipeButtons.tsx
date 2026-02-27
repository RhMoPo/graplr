import React from 'react'
import { View, Pressable, Text, StyleSheet } from 'react-native'

interface SwipeButtonsProps {
  onSwipeLeft: () => void
  onSwipeRight: () => void
}

export default function SwipeButtons({ onSwipeLeft, onSwipeRight }: SwipeButtonsProps) {
  return (
    <View style={styles.container}>
      <Pressable style={[styles.button, styles.passButton]} onPress={onSwipeLeft}>
        <Text style={styles.passText}>X</Text>
      </Pressable>
      <Pressable style={[styles.button, styles.acceptButton]} onPress={onSwipeRight}>
        <Text style={styles.acceptText}>✓</Text>
      </Pressable>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 40,
    paddingVertical: 20,
  },
  button: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
  },
  passButton: {
    borderColor: '#EF4444',
  },
  acceptButton: {
    borderColor: '#22C55E',
  },
  passText: {
    fontSize: 28,
    fontWeight: '700',
    color: '#EF4444',
  },
  acceptText: {
    fontSize: 28,
    fontWeight: '700',
    color: '#22C55E',
  },
})
