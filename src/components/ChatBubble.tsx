import React from 'react'
import { View, Text, StyleSheet } from 'react-native'
import { Message } from '../types/database'

interface ChatBubbleProps {
  message: Message
  isSender: boolean
}

export default function ChatBubble({ message, isSender }: ChatBubbleProps) {
  const time = new Date(message.created_at)
  const timeStr = time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })

  return (
    <View style={[styles.row, isSender ? styles.rowRight : styles.rowLeft]}>
      <View style={[styles.bubble, isSender ? styles.senderBubble : styles.receiverBubble]}>
        <Text style={styles.text}>{message.content}</Text>
        <Text style={styles.timestamp}>{timeStr}</Text>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  row: {
    paddingHorizontal: 16,
    paddingVertical: 2,
  },
  rowRight: {
    alignItems: 'flex-end',
  },
  rowLeft: {
    alignItems: 'flex-start',
  },
  bubble: {
    maxWidth: '75%',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 16,
  },
  senderBubble: {
    backgroundColor: '#E85D2C',
    borderBottomRightRadius: 4,
  },
  receiverBubble: {
    backgroundColor: '#2A2A2A',
    borderBottomLeftRadius: 4,
  },
  text: {
    fontSize: 15,
    color: '#FFFFFF',
    lineHeight: 20,
  },
  timestamp: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.6)',
    marginTop: 4,
    alignSelf: 'flex-end',
  },
})
