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

  subscribeToMessages: (matchId: string, onMessage: (message: Message) => void): RealtimeChannel => {
    return supabase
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
      .subscribe()
  },

  unsubscribeFromMessages: (channel: RealtimeChannel): void => {
    supabase.removeChannel(channel)
  },
}
