import { useEffect, useCallback, useRef } from 'react'
import { View, Text, FlatList, StyleSheet, Pressable } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { Message } from '../../src/types/database'
import { useMessageStore } from '../../src/stores/messageStore'
import { useAuthStore } from '../../src/stores/authStore'
import { useMatchStore } from '../../src/stores/matchStore'
import ChatBubble from '../../src/components/ChatBubble'
import ChatInput from '../../src/components/ChatInput'
import BeltBadge from '../../src/components/BeltBadge'
import LoadingSpinner from '../../src/components/LoadingSpinner'

export default function ChatScreen() {
  const { matchId } = useLocalSearchParams<{ matchId: string }>()
  const router = useRouter()
  const { user } = useAuthStore()
  const { messages, isLoading, fetchMessages, sendMessage, subscribeToMessages, unsubscribe } = useMessageStore()
  const { matches } = useMatchStore()
  const listRef = useRef<FlatList>(null)

  const match = matches.find((m) => m.id === matchId)
  const opponent = match?.opponent

  useEffect(() => {
    if (!matchId) return
    fetchMessages(matchId)
    subscribeToMessages(matchId)
    return () => unsubscribe()
  }, [matchId])

  const handleSend = useCallback((content: string) => {
    if (!matchId) return
    sendMessage(matchId, content)
  }, [matchId, sendMessage])

  const renderItem = useCallback(({ item }: { item: Message }) => (
    <ChatBubble message={item} isSender={item.sender_id === user?.id} />
  ), [user?.id])

  if (isLoading && messages.length === 0) {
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
        <View style={styles.headerInfo}>
          <Text style={styles.headerName}>{opponent?.display_name ?? 'Chat'}</Text>
          {opponent && (
            <BeltBadge belt={opponent.belt} stripes={opponent.stripes} />
          )}
        </View>
        <View style={styles.headerSpacer} />
      </View>

      <FlatList
        ref={listRef}
        data={messages}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        inverted
        contentContainerStyle={styles.messagesList}
      />

      <ChatInput onSend={handleSend} />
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
  headerInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  headerName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  headerSpacer: {
    width: 48,
  },
  messagesList: {
    paddingVertical: 8,
  },
})
