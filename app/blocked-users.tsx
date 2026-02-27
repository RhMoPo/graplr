import { useEffect, useState } from 'react'
import { View, Text, FlatList, Pressable, Image, Alert, StyleSheet } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useRouter } from 'expo-router'
import { Profile } from '../src/types/database'
import { useBlockStore } from '../src/stores/blockStore'
import { profileService } from '../src/services/profileService'
import EmptyState from '../src/components/EmptyState'
import LoadingSpinner from '../src/components/LoadingSpinner'

interface BlockedUser {
  id: string
  display_name: string
  avatar_url: string | null
}

export default function BlockedUsersScreen() {
  const router = useRouter()
  const { blockedUserIds, fetchBlockedUsers, unblockUser } = useBlockStore()
  const [blockedProfiles, setBlockedProfiles] = useState<BlockedUser[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    loadBlockedUsers()
  }, [])

  const loadBlockedUsers = async () => {
    setIsLoading(true)
    try {
      await fetchBlockedUsers()
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    const fetchProfiles = async () => {
      if (blockedUserIds.length === 0) {
        setBlockedProfiles([])
        return
      }
      const profiles = await Promise.all(
        blockedUserIds.map(async (id) => {
          try {
            const profile = await profileService.getById(id)
            if (profile) {
              return { id: profile.id, display_name: profile.display_name, avatar_url: profile.avatar_url }
            }
          } catch {}
          return { id, display_name: 'Unknown User', avatar_url: null }
        })
      )
      setBlockedProfiles(profiles)
    }
    fetchProfiles()
  }, [blockedUserIds])

  const handleUnblock = (user: BlockedUser) => {
    Alert.alert(
      `Unblock ${user.display_name}?`,
      'They will be able to see your profile again.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Unblock',
          onPress: async () => {
            await unblockUser(user.id)
          },
        },
      ],
    )
  }

  const renderItem = ({ item }: { item: BlockedUser }) => (
    <View style={styles.userRow}>
      <View style={styles.userInfo}>
        {item.avatar_url ? (
          <Image source={{ uri: item.avatar_url }} style={styles.avatar} />
        ) : (
          <View style={styles.avatarPlaceholder}>
            <Text style={styles.avatarInitial}>
              {item.display_name.charAt(0).toUpperCase()}
            </Text>
          </View>
        )}
        <Text style={styles.displayName}>{item.display_name}</Text>
      </View>
      <Pressable style={styles.unblockButton} onPress={() => handleUnblock(item)}>
        <Text style={styles.unblockText}>Unblock</Text>
      </Pressable>
    </View>
  )

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <LoadingSpinner />
      </SafeAreaView>
    )
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Pressable style={styles.backButton} onPress={() => router.back()}>
          <Text style={styles.backText}>{'<'}</Text>
        </Pressable>
        <Text style={styles.title}>Blocked Users</Text>
        <View style={styles.backButton} />
      </View>

      <FlatList
        data={blockedProfiles}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={blockedProfiles.length === 0 ? styles.emptyContainer : styles.listContent}
        ListEmptyComponent={
          <EmptyState
            title="No blocked users"
            subtitle="Users you block will appear here."
          />
        }
        ItemSeparatorComponent={() => <View style={styles.separator} />}
      />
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
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#1A1A1A',
  },
  backButton: {
    width: 48,
    height: 48,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backText: {
    fontSize: 24,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  title: {
    flex: 1,
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  listContent: {
    paddingVertical: 8,
  },
  emptyContainer: {
    flex: 1,
  },
  userRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
  },
  avatarPlaceholder: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#2A2A2A',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarInitial: {
    fontSize: 18,
    fontWeight: '600',
    color: '#9CA3AF',
  },
  displayName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    marginLeft: 12,
  },
  unblockButton: {
    backgroundColor: '#1A1A1A',
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: '#2A2A2A',
  },
  unblockText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  separator: {
    height: 1,
    backgroundColor: '#1A1A1A',
    marginHorizontal: 16,
  },
})
