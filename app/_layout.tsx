import { useEffect } from 'react'
import { Slot, useRouter, useSegments } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import { GestureHandlerRootView } from 'react-native-gesture-handler'
import { StyleSheet } from 'react-native'
import { useAuthStore } from '../src/stores/authStore'
import { useProfileStore } from '../src/stores/profileStore'

export default function RootLayout() {
  const { isAuthenticated, isLoading, initialize } = useAuthStore()
  const { profile, fetchProfile } = useProfileStore()
  const segments = useSegments()
  const router = useRouter()

  useEffect(() => {
    initialize()
  }, [])

  useEffect(() => {
    if (isAuthenticated) {
      fetchProfile()
    }
  }, [isAuthenticated])

  useEffect(() => {
    if (isLoading) return

    const inTabs = segments[0] === '(tabs)'
    const inSetup = segments[0] === 'profile-setup'

    if (!isAuthenticated && (inTabs || inSetup)) {
      router.replace('/')
    } else if (isAuthenticated && !profile && !inSetup) {
      router.replace('/profile-setup')
    } else if (isAuthenticated && profile && !inTabs) {
      router.replace('/(tabs)/swipe')
    }
  }, [isAuthenticated, isLoading, profile, segments])

  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <StatusBar style="light" />
        <Slot />
      </SafeAreaProvider>
    </GestureHandlerRootView>
  )
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
})
