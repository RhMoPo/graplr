import { useEffect } from 'react'
import { View, Text, Pressable, Image, ScrollView, StyleSheet } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useRouter } from 'expo-router'
import { useProfileStore } from '../../src/stores/profileStore'
import { useAuthStore } from '../../src/stores/authStore'
import { WEIGHT_CLASS_LABELS } from '../../src/constants'
import BeltBadge from '../../src/components/BeltBadge'
import PhotoCarousel from '../../src/components/PhotoCarousel'

const GI_LABELS = { gi: 'Gi', nogi: 'No-Gi', both: 'Both' } as const

export default function ProfileScreen() {
  const router = useRouter()
  const { profile, photos, fetchPhotos } = useProfileStore()
  const { signOut } = useAuthStore()

  useEffect(() => {
    fetchPhotos()
  }, [])

  if (!profile) return null

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Profile</Text>
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        {/* Photos & Name */}
        <View style={styles.photoSection}>
          <View style={styles.carouselWrapper}>
            <PhotoCarousel
              photos={photos}
              avatarUrl={profile.avatar_url}
              displayName={profile.display_name}
              height={280}
            />
          </View>
          <Text style={styles.displayName}>{profile.display_name}</Text>
          <BeltBadge belt={profile.belt} stripes={profile.stripes} />
        </View>

        {/* Info Cards */}
        <View style={styles.card}>
          <View style={styles.row}>
            <Text style={styles.rowLabel}>Weight Class</Text>
            <Text style={styles.rowValue}>{WEIGHT_CLASS_LABELS[profile.weight_class]}</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.row}>
            <Text style={styles.rowLabel}>Style</Text>
            <Text style={styles.rowValue}>{GI_LABELS[profile.gi_preference]}</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.row}>
            <Text style={styles.rowLabel}>Location</Text>
            <Text style={styles.rowValue}>{profile.location_city}</Text>
          </View>
          {profile.home_gym && (
            <>
              <View style={styles.divider} />
              <View style={styles.row}>
                <Text style={styles.rowLabel}>Home Gym</Text>
                <Text style={styles.rowValue}>{profile.home_gym}</Text>
              </View>
            </>
          )}
        </View>

        {profile.bio && (
          <View style={styles.card}>
            <Text style={styles.bioLabel}>Bio</Text>
            <Text style={styles.bioText}>{profile.bio}</Text>
          </View>
        )}

        {/* Actions */}
        <Pressable style={styles.editButton} onPress={() => router.push('/edit-profile')}>
          <Text style={styles.editButtonText}>Edit Profile</Text>
        </Pressable>

        <Pressable style={styles.settingsButton} onPress={() => router.push('/blocked-users')}>
          <Text style={styles.settingsButtonText}>Blocked Users</Text>
        </Pressable>

        <Pressable style={styles.logoutButton} onPress={signOut}>
          <Text style={styles.logoutText}>Log Out</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0A0A',
  },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 32,
  },
  photoSection: {
    alignItems: 'center',
    gap: 12,
    marginBottom: 24,
  },
  carouselWrapper: {
    width: '100%',
    borderRadius: 16,
    overflow: 'hidden',
  },
  displayName: {
    fontSize: 22,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  card: {
    backgroundColor: '#1A1A1A',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  rowLabel: {
    fontSize: 14,
    color: '#9CA3AF',
  },
  rowValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
    flexShrink: 1,
    textAlign: 'right',
    marginLeft: 16,
  },
  divider: {
    height: 1,
    backgroundColor: '#2A2A2A',
  },
  bioLabel: {
    fontSize: 14,
    color: '#9CA3AF',
    marginBottom: 8,
  },
  bioText: {
    fontSize: 14,
    color: '#FFFFFF',
    lineHeight: 20,
  },
  editButton: {
    backgroundColor: '#E85D2C',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    minHeight: 48,
    justifyContent: 'center',
    marginBottom: 12,
  },
  editButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  settingsButton: {
    backgroundColor: '#1A1A1A',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    minHeight: 48,
    justifyContent: 'center',
    marginBottom: 12,
  },
  settingsButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  logoutButton: {
    backgroundColor: '#2A2A2A',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    minHeight: 48,
    justifyContent: 'center',
  },
  logoutText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#9CA3AF',
  },
})
