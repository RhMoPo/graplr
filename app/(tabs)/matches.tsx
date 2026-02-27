import { useEffect, useCallback } from 'react'
import { View, FlatList, StyleSheet, Alert } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useRouter } from 'expo-router'
import { useMatchStore } from '../../src/stores/matchStore'
import { useBlockStore } from '../../src/stores/blockStore'
import { MatchWithDetails } from '../../src/services/matchService'
import MatchCard from '../../src/components/MatchCard'
import EmptyState from '../../src/components/EmptyState'
import LoadingSpinner from '../../src/components/LoadingSpinner'

export default function MatchesScreen() {
  const router = useRouter()
  const { matches, isLoading, fetchMatches, subscribeToNewMatches, unsubscribe } = useMatchStore()
  const { blockedUserIds, fetchBlockedUsers } = useBlockStore()

  useEffect(() => {
    fetchMatches()
    fetchBlockedUsers()
    subscribeToNewMatches()
    return () => unsubscribe()
  }, [])

  const filteredMatches = matches.filter((m) => !blockedUserIds.includes(m.opponent.id))

  const handleRefresh = useCallback(() => {
    fetchMatches()
  }, [fetchMatches])

  const { unmatch } = useMatchStore()

  const handleLongPress = useCallback((item: MatchWithDetails) => {
    Alert.alert(
      `Unmatch from ${item.opponent.display_name}?`,
      'This will delete your conversation.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Unmatch',
          style: 'destructive',
          onPress: () => unmatch(item.id),
        },
      ],
    )
  }, [unmatch])

  const renderItem = useCallback(({ item }: { item: MatchWithDetails }) => (
    <MatchCard
      match={item}
      onPress={() => router.push(`/chat/${item.id}`)}
      onLongPress={() => handleLongPress(item)}
    />
  ), [router, handleLongPress])

  if (isLoading && filteredMatches.length === 0) {
    return (
      <SafeAreaView style={styles.container}>
        <LoadingSpinner />
      </SafeAreaView>
    )
  }

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        data={filteredMatches}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={filteredMatches.length === 0 ? styles.emptyContainer : undefined}
        ListEmptyComponent={
          <EmptyState
            title="No matches yet"
            subtitle="Keep swiping!"
          />
        }
        refreshing={isLoading}
        onRefresh={handleRefresh}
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
  emptyContainer: {
    flex: 1,
  },
  separator: {
    height: 1,
    backgroundColor: '#1A1A1A',
    marginHorizontal: 16,
  },
})
