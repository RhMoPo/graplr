import { Message } from '../types/database'
import { supabase } from '../lib/supabase'
import { RealtimeChannel } from '@supabase/supabase-js'
import { z } from 'zod'

const messageInputSchema = z.object({
  match_id: z.string().uuid(),
  sender_id: z.string().uuid(),
  content: z.string().min(1).max(5000),
})

export const messageService = {
  getMessages: async (matchId: string, limit: number = 50, offset: number = 0): Promise<Message[]> => {
    const { data, error } = await supabase
      .from('messages')
      .select('*')
      .eq('match_id', matchId)
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1)
    if (error) throw error
    return data ?? []
  },

  sendMessage: async (matchId: string, senderId: string, content: string): Promise<Message> => {
    const validated = messageInputSchema.parse({
      match_id: matchId,
      sender_id: senderId,
      content,
    })

    const { data, error } = await supabase
      .from('messages')
      .insert(validated)
      .select()
      .single()
    if (error) throw error
    return data
  },

  markAsRead: async (matchId: string, userId: string): Promise<void> => {
    const { error } = await supabase
      .from('messages')
      .update({ read_at: new Date().toISOString() })
      .eq('match_id', matchId)
      .neq('sender_id', userId)
      .is('read_at', null)
    if (error) throw error
  },

  subscribeToMessages: (
    matchId: string,
    onMessage: (message: Message) => void,
    onMessageUpdate?: (message: Message) => void,
  ): RealtimeChannel => {
    let channel = supabase
      .channel(`messages:${matchId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `match_id=eq.${matchId}`,
        },
        (payload) => onMessage(payload.new as Message),
      )

    if (onMessageUpdate) {
      channel = channel.on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'messages',
          filter: `match_id=eq.${matchId}`,
        },
        (payload) => onMessageUpdate(payload.new as Message),
      )
    }

    return channel.subscribe()
  },

  unsubscribeFromMessages: (channel: RealtimeChannel): void => {
    supabase.removeChannel(channel)
  },

  broadcastTyping: (matchId: string, userId: string): void => {
    supabase.channel(`typing:${matchId}`).send({
      type: 'broadcast',
      event: 'typing',
      payload: { userId },
    })
  },

  subscribeToTyping: (matchId: string, onTyping: (userId: string) => void): RealtimeChannel => {
    return supabase
      .channel(`typing:${matchId}`)
      .on('broadcast', { event: 'typing' }, (payload) => {
        onTyping(payload.payload.userId)
      })
      .subscribe()
  },

  unsubscribeFromTyping: (channel: RealtimeChannel): void => {
    supabase.removeChannel(channel)
  },
}
