import React from 'react'
import { View, Text, StyleSheet, Dimensions } from 'react-native'
import { Gesture, GestureDetector } from 'react-native-gesture-handler'
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  runOnJS,
  interpolate,
  Extrapolation,
} from 'react-native-reanimated'
import { Profile, SwipeDirection } from '../types/database'
import FighterCard from './FighterCard'

const SCREEN_WIDTH = Dimensions.get('window').width
const SWIPE_THRESHOLD = 120

interface SwipeableCardProps {
  profile: Profile
  distance?: number
  onSwipe: (direction: SwipeDirection) => void
}

export default function SwipeableCard({ profile, distance, onSwipe }: SwipeableCardProps) {
  const translateX = useSharedValue(0)
  const translateY = useSharedValue(0)

  const handleSwipe = (direction: SwipeDirection) => {
    onSwipe(direction)
  }

  const panGesture = Gesture.Pan()
    .onUpdate((event) => {
      translateX.value = event.translationX
      translateY.value = event.translationY
    })
    .onEnd((event) => {
      if (Math.abs(event.translationX) > SWIPE_THRESHOLD) {
        const direction: SwipeDirection = event.translationX > 0 ? 'right' : 'left'
        const offscreen = event.translationX > 0 ? SCREEN_WIDTH * 1.5 : -SCREEN_WIDTH * 1.5
        translateX.value = withTiming(offscreen, { duration: 300 }, () => {
          runOnJS(handleSwipe)(direction)
        })
      } else {
        translateX.value = withSpring(0)
        translateY.value = withSpring(0)
      }
    })

  const cardStyle = useAnimatedStyle(() => {
    const rotation = interpolate(
      translateX.value,
      [-SCREEN_WIDTH / 2, 0, SCREEN_WIDTH / 2],
      [-15, 0, 15],
      Extrapolation.CLAMP,
    )
    return {
      transform: [
        { translateX: translateX.value },
        { translateY: translateY.value },
        { rotate: `${rotation}deg` },
      ],
    }
  })

  const rightOverlayStyle = useAnimatedStyle(() => ({
    opacity: interpolate(translateX.value, [0, SWIPE_THRESHOLD], [0, 1], Extrapolation.CLAMP),
  }))

  const leftOverlayStyle = useAnimatedStyle(() => ({
    opacity: interpolate(translateX.value, [-SWIPE_THRESHOLD, 0], [1, 0], Extrapolation.CLAMP),
  }))

  return (
    <GestureDetector gesture={panGesture}>
      <Animated.View style={[styles.container, cardStyle]}>
        <FighterCard profile={profile} distance={distance} />
        <Animated.View style={[styles.overlay, styles.rightOverlay, rightOverlayStyle]}>
          <Text style={styles.overlayTextRight}>ROLL!</Text>
        </Animated.View>
        <Animated.View style={[styles.overlay, styles.leftOverlay, leftOverlayStyle]}>
          <Text style={styles.overlayTextLeft}>PASS</Text>
        </Animated.View>
      </Animated.View>
    </GestureDetector>
  )
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    width: '100%',
  },
  overlay: {
    position: 'absolute',
    top: 40,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 3,
  },
  rightOverlay: {
    left: 24,
    borderColor: '#22C55E',
  },
  leftOverlay: {
    right: 24,
    borderColor: '#EF4444',
  },
  overlayTextRight: {
    fontSize: 32,
    fontWeight: '800',
    color: '#22C55E',
  },
  overlayTextLeft: {
    fontSize: 32,
    fontWeight: '800',
    color: '#EF4444',
  },
})
