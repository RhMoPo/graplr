import { useEffect, useCallback, useRef, useState } from 'react'
import { View, Text, FlatList, StyleSheet, Pressable, Alert } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { Message } from '../../src/types/database'
import { useMessageStore } from '../../src/stores/messageStore'
import { useAuthStore } from '../../src/stores/authStore'
import { useMatchStore } from '../../src/stores/matchStore'
import { useBlockStore } from '../../src/stores/blockStore'
import { reportService } from '../../src/services/reportService'
import ChatBubble from '../../src/components/ChatBubble'
import ChatInput from '../../src/components/ChatInput'
import TypingIndicator from '../../src/components/TypingIndicator'
import BeltBadge from '../../src/components/BeltBadge'
import LoadingSpinner from '../../src/components/LoadingSpinner'
import ReportModal from '../../src/components/ReportModal'

export default function ChatScreen() {
  const { matchId } = useLocalSearchParams<{ matchId: string }>()
  const router = useRouter()
  const { user } = useAuthStore()
  const {
    messages,
    isLoading,
    isOpponentTyping,
    fetchMessages,
    sendMessage,
    subscribeToMessages,
    unsubscribe,
    markAsRead,
    broadcastTyping,
  } = useMessageStore()
  const { matches } = useMatchStore()
  const listRef = useRef<FlatList>(null)

  const [showReport, setShowReport] = useState(false)

  const match = matches.find((m) => m.id === matchId)
  const opponent = match?.opponent

  useEffect(() => {
    if (!matchId) return
    fetchMessages(matchId)
    subscribeToMessages(matchId)
    markAsRead(matchId)
    return () => unsubscribe()
  }, [matchId])

  const handleSend = useCallback((content: string) => {
    if (!matchId) return
    sendMessage(matchId, content)
  }, [matchId, sendMessage])

  const handleTyping = useCallback(() => {
    if (!matchId) return
    broadcastTyping(matchId)
  }, [matchId, broadcastTyping])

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
        <Pressable
          style={styles.optionsButton}
          onPress={() => {
            Alert.alert('Options', undefined, [
              {
                text: 'Report User',
                onPress: () => setShowReport(true),
              },
              {
                text: 'Block User',
                style: 'destructive',
                onPress: () => {
                  Alert.alert(
                    `Block ${opponent?.display_name ?? 'this person'}?`,
                    'They won\'t be able to see your profile or contact you. This will also unmatch you.',
                    [
                      { text: 'Cancel', style: 'cancel' },
                      {
                        text: 'Block',
                        style: 'destructive',
                        onPress: async () => {
                          if (opponent) {
                            await useBlockStore.getState().blockUser(opponent.id)
                          }
                          await useMatchStore.getState().unmatch(matchId!)
                          router.replace('/(tabs)/matches')
                        },
                      },
                    ],
                  )
                },
              },
              {
                text: 'Unmatch',
                style: 'destructive',
                onPress: () => {
                  Alert.alert(
                    `Unmatch from ${opponent?.display_name ?? 'this person'}?`,
                    'This will delete your conversation.',
                    [
                      { text: 'Cancel', style: 'cancel' },
                      {
                        text: 'Unmatch',
                        style: 'destructive',
                        onPress: async () => {
                          await useMatchStore.getState().unmatch(matchId!)
                          router.replace('/(tabs)/matches')
                        },
                      },
                    ],
                  )
                },
              },
              { text: 'Cancel', style: 'cancel' },
            ])
          }}
        >
          <Text style={styles.optionsText}>...</Text>
        </Pressable>
      </View>

      <FlatList
        ref={listRef}
        data={messages}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        inverted
        contentContainerStyle={styles.messagesList}
      />

      {isOpponentTyping && (
        <TypingIndicator name={opponent?.display_name ?? 'Opponent'} />
      )}

      <ChatInput onSend={handleSend} onTyping={handleTyping} />

      <ReportModal
        visible={showReport}
        onClose={() => setShowReport(false)}
        onSubmit={async (reason, details) => {
          if (user && opponent) {
            await reportService.submitReport(user.id, opponent.id, reason, details)
          }
          setShowReport(false)
          Alert.alert('Report Submitted', 'Thank you for helping keep the community safe.')
        }}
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
  optionsButton: {
    width: 48,
    height: 48,
    justifyContent: 'center',
    alignItems: 'center',
  },
  optionsText: {
    fontSize: 20,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  messagesList: {
    paddingVertical: 8,
  },
})
