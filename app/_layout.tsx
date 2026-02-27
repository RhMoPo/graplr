import { useEffect } from 'react'
import { Slot, useRouter, useSegments } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import { GestureHandlerRootView } from 'react-native-gesture-handler'
import { ActivityIndicator, StyleSheet, View } from 'react-native'
import * as Notifications from 'expo-notifications'
import { useAuthStore } from '../src/stores/authStore'
import { useProfileStore } from '../src/stores/profileStore'
import { useNotificationStore } from '../src/stores/notificationStore'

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
      fetchProfile().then(() => {
        useNotificationStore.getState().registerAndSave().catch(() => {})
      })
    }
  }, [isAuthenticated])

  useEffect(() => {
    const subscription = Notifications.addNotificationResponseReceivedListener((response) => {
      const data = response.notification.request.content.data
      if (data?.type === 'new_match') {
        router.push('/(tabs)/matches')
      } else if (data?.type === 'new_message' && data?.matchId) {
        router.push(`/chat/${data.matchId}`)
      }
    })
    return () => subscription.remove()
  }, [])

  useEffect(() => {
    if (isLoading) return

    const inTabs = segments[0] === '(tabs)'
    const inSetup = segments[0] === 'profile-setup'
    const inEditProfile = segments[0] === 'edit-profile'
    const inBlockedUsers = segments[0] === 'blocked-users'

    if (!isAuthenticated && (inTabs || inSetup || inEditProfile || inBlockedUsers)) {
      router.replace('/')
    } else if (isAuthenticated && !profile && !inSetup) {
      router.replace('/profile-setup')
    } else if (isAuthenticated && profile && !inTabs && !inEditProfile && !inBlockedUsers) {
      router.replace('/(tabs)/swipe')
    }
  }, [isAuthenticated, isLoading, profile, segments])

  if (isLoading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color="#E85D2C" />
      </View>
    )
  }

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
  loading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#0A0A0A',
  },
})
