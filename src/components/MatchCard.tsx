import React from 'react'
import { View, Text, Pressable, Image, StyleSheet } from 'react-native'
import { Profile, Message } from '../types/database'
import { MatchWithDetails } from '../services/matchService'
import BeltBadge from './BeltBadge'

interface MatchCardProps {
  match: MatchWithDetails
  onPress: () => void
  onLongPress?: () => void
}

export default function MatchCard({ match, onPress, onLongPress }: MatchCardProps) {
  const { opponent, lastMessage } = match

  const formatTime = (dateStr: string) => {
    const date = new Date(dateStr)
    const now = new Date()
    const diff = now.getTime() - date.getTime()
    const hours = Math.floor(diff / (1000 * 60 * 60))
    if (hours < 1) return 'Just now'
    if (hours < 24) return `${hours}h ago`
    const days = Math.floor(hours / 24)
    if (days < 7) return `${days}d ago`
    return date.toLocaleDateString()
  }

  return (
    <Pressable style={styles.container} onPress={onPress} onLongPress={onLongPress}>
      {opponent.avatar_url ? (
        <Image source={{ uri: opponent.avatar_url }} style={styles.avatar} />
      ) : (
        <View style={styles.avatarPlaceholder}>
          <Text style={styles.avatarText}>
            {opponent.display_name.charAt(0).toUpperCase()}
          </Text>
        </View>
      )}
      <View style={styles.info}>
        <View style={styles.topRow}>
          <Text style={styles.name} numberOfLines={1}>{opponent.display_name}</Text>
          <BeltBadge belt={opponent.belt} stripes={opponent.stripes} />
        </View>
        {lastMessage ? (
          <Text style={styles.lastMessage} numberOfLines={1}>
            {lastMessage.content}
          </Text>
        ) : (
          <Text style={styles.lastMessage}>New match! Say hello</Text>
        )}
      </View>
      <Text style={styles.timestamp}>
        {lastMessage ? formatTime(lastMessage.created_at) : formatTime(match.created_at)}
      </Text>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
    minHeight: 72,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
  },
  avatarPlaceholder: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#2A2A2A',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontSize: 20,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  info: {
    flex: 1,
    gap: 4,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  name: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    flexShrink: 1,
  },
  lastMessage: {
    fontSize: 14,
    color: '#9CA3AF',
  },
  timestamp: {
    fontSize: 12,
    color: '#9CA3AF',
  },
})
