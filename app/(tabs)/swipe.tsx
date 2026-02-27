import { useEffect, useState, useCallback } from 'react'
import {
  View,
  Text,
  Pressable,
  Image,
  Modal,
  StyleSheet,
  Dimensions,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useRouter } from 'expo-router'
import { SwipeDirection, FilterPreferences } from '../../src/types/database'
import { useSwipeStore } from '../../src/stores/swipeStore'
import { useAuthStore } from '../../src/stores/authStore'
import { profileService } from '../../src/services/profileService'
import SwipeableCard from '../../src/components/SwipeableCard'
import SwipeButtons from '../../src/components/SwipeButtons'
import FilterModal from '../../src/components/FilterModal'
import EmptyState from '../../src/components/EmptyState'
import LoadingSpinner from '../../src/components/LoadingSpinner'

export default function SwipeScreen() {
  const router = useRouter()
  const { user } = useAuthStore()
  const { stack, currentIndex, isLoading, fetchStack, swipe } = useSwipeStore()

  const [showFilters, setShowFilters] = useState(false)
  const [filters, setFilters] = useState<Partial<FilterPreferences>>({})
  const [matchOverlay, setMatchOverlay] = useState<{
    visible: boolean
    matchedProfile: typeof stack[0] | null
  }>({ visible: false, matchedProfile: null })

  useEffect(() => {
    fetchStack()
    if (user) {
      profileService.getFilterPreferences(user.id).then((prefs) => {
        if (prefs) setFilters(prefs)
      })
    }
  }, [])

  const handleSwipe = useCallback(async (direction: SwipeDirection) => {
    const currentProfile = stack[currentIndex]
    const isMatch = await swipe(direction)
    if (isMatch && currentProfile) {
      setMatchOverlay({ visible: true, matchedProfile: currentProfile })
    }
  }, [stack, currentIndex, swipe])

  const handleSaveFilters = async (newFilters: Partial<FilterPreferences>) => {
    setFilters(newFilters)
    if (user) {
      await profileService.updateFilterPreferences(user.id, newFilters)
    }
    fetchStack()
  }

  const remaining = stack.slice(currentIndex)

  if (isLoading && remaining.length === 0) {
    return (
      <SafeAreaView style={styles.container}>
        <LoadingSpinner />
      </SafeAreaView>
    )
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Graplr</Text>
        <View style={styles.headerActions}>
          <Pressable style={styles.filterButton} onPress={() => setShowFilters(true)}>
            <Text style={styles.filterText}>Filter</Text>
          </Pressable>
          <Pressable style={styles.logoutButton} onPress={() => useAuthStore.getState().signOut()}>
            <Text style={styles.logoutText}>Log Out</Text>
          </Pressable>
        </View>
      </View>

      <View style={styles.cardContainer}>
        {remaining.length > 0 ? (
          remaining.slice(0, 3).map((profile, index) => {
            const isTop = index === 0
            return (
              <View
                key={profile.id}
                style={[
                  styles.cardWrapper,
                  {
                    zIndex: 3 - index,
                    transform: [{ scale: 1 - index * 0.05 }],
                    top: index * 8,
                  },
                ]}
                pointerEvents={isTop ? 'auto' : 'none'}
              >
                {isTop ? (
                  <SwipeableCard
                    profile={profile}
                    onSwipe={handleSwipe}
                  />
                ) : (
                  <View style={styles.backgroundCard}>
                    <View style={styles.backgroundCardInner} />
                  </View>
                )}
              </View>
            )
          })
        ) : (
          <EmptyState
            title="No more fighters nearby"
            subtitle="Adjust your filters or check back later."
          />
        )}
      </View>

      {remaining.length > 0 && (
        <SwipeButtons
          onSwipeLeft={() => handleSwipe('left')}
          onSwipeRight={() => handleSwipe('right')}
        />
      )}

      <FilterModal
        visible={showFilters}
        onClose={() => setShowFilters(false)}
        currentFilters={filters}
        onSave={handleSaveFilters}
      />

      <Modal visible={matchOverlay.visible} animationType="fade" transparent>
        <View style={styles.matchOverlay}>
          <Text style={styles.matchTitle}>IT'S A MATCH!</Text>
          {matchOverlay.matchedProfile && (
            <View style={styles.matchPhotos}>
              {matchOverlay.matchedProfile.avatar_url ? (
                <Image
                  source={{ uri: matchOverlay.matchedProfile.avatar_url }}
                  style={styles.matchAvatar}
                />
              ) : (
                <View style={[styles.matchAvatar, styles.matchAvatarPlaceholder]}>
                  <Text style={styles.matchAvatarText}>
                    {matchOverlay.matchedProfile.display_name.charAt(0)}
                  </Text>
                </View>
              )}
              <Text style={styles.matchName}>{matchOverlay.matchedProfile.display_name}</Text>
            </View>
          )}
          <Pressable
            style={styles.matchButton}
            onPress={() => {
              setMatchOverlay({ visible: false, matchedProfile: null })
              router.push('/(tabs)/matches')
            }}
          >
            <Text style={styles.matchButtonText}>Send a message</Text>
          </Pressable>
          <Pressable
            style={styles.matchDismiss}
            onPress={() => setMatchOverlay({ visible: false, matchedProfile: null })}
          >
            <Text style={styles.matchDismissText}>Keep swiping</Text>
          </Pressable>
        </View>
      </Modal>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0A0A',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  headerActions: {
    flexDirection: 'row',
    gap: 8,
  },
  filterButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#1A1A1A',
    borderRadius: 20,
    minHeight: 48,
    justifyContent: 'center',
  },
  filterText: {
    fontSize: 14,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  logoutButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#2A2A2A',
    borderRadius: 20,
    minHeight: 48,
    justifyContent: 'center',
  },
  logoutText: {
    fontSize: 14,
    color: '#9CA3AF',
    fontWeight: '600',
  },
  cardContainer: {
    flex: 1,
    paddingHorizontal: 16,
    justifyContent: 'center',
  },
  cardWrapper: {
    position: 'absolute',
    left: 16,
    right: 16,
  },
  backgroundCard: {
    width: '100%',
    height: 460,
  },
  backgroundCardInner: {
    flex: 1,
    backgroundColor: '#1A1A1A',
    borderRadius: 16,
  },
  matchOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.9)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  matchTitle: {
    fontSize: 36,
    fontWeight: '800',
    color: '#E85D2C',
    marginBottom: 32,
  },
  matchPhotos: {
    alignItems: 'center',
    marginBottom: 32,
  },
  matchAvatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
    marginBottom: 16,
  },
  matchAvatarPlaceholder: {
    backgroundColor: '#2A2A2A',
    justifyContent: 'center',
    alignItems: 'center',
  },
  matchAvatarText: {
    fontSize: 48,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  matchName: {
    fontSize: 24,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  matchButton: {
    backgroundColor: '#E85D2C',
    borderRadius: 12,
    paddingHorizontal: 32,
    paddingVertical: 14,
    minHeight: 48,
    justifyContent: 'center',
    marginBottom: 16,
  },
  matchButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  matchDismiss: {
    paddingVertical: 12,
    minHeight: 48,
    justifyContent: 'center',
  },
  matchDismissText: {
    fontSize: 14,
    color: '#9CA3AF',
  },
})
