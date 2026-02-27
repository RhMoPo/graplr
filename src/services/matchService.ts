import { Match, Profile, Message } from '../types/database'
import { supabase } from '../lib/supabase'
import { RealtimeChannel } from '@supabase/supabase-js'

export interface MatchWithDetails extends Match {
  opponent: Profile
  lastMessage: Message | null
}

export const matchService = {
  getMatches: async (userId: string): Promise<MatchWithDetails[]> => {
    const { data: matches, error } = await supabase
      .from('matches')
      .select('*')
      .or(`user1_id.eq.${userId},user2_id.eq.${userId}`)
      .order('created_at', { ascending: false })
    if (error) throw error
    if (!matches || matches.length === 0) return []

    const opponentIds = matches.map((m: Match) =>
      m.user1_id === userId ? m.user2_id : m.user1_id,
    )

    const { data: profiles, error: profilesError } = await supabase
      .from('profiles')
      .select('*')
      .in('id', opponentIds)
    if (profilesError) throw profilesError

    const profileMap = new Map<string, Profile>()
    for (const p of (profiles ?? [])) {
      profileMap.set(p.id, p)
    }

    const matchIds = matches.map((m: Match) => m.id)

    // Get latest message for each match using a subquery approach:
    // fetch most recent messages per match
    const { data: messages, error: messagesError } = await supabase
      .from('messages')
      .select('*')
      .in('match_id', matchIds)
      .order('created_at', { ascending: false })
    if (messagesError) throw messagesError

    const lastMessageMap = new Map<string, Message>()
    for (const msg of (messages ?? [])) {
      if (!lastMessageMap.has(msg.match_id)) {
        lastMessageMap.set(msg.match_id, msg)
      }
    }

    return matches.map((match: Match) => {
      const opponentId = match.user1_id === userId ? match.user2_id : match.user1_id
      return {
        ...match,
        opponent: profileMap.get(opponentId)!,
        lastMessage: lastMessageMap.get(match.id) ?? null,
      }
    })
  },

  subscribeToNewMatches: (userId: string, onMatch: (match: Match) => void): RealtimeChannel => {
    return supabase
      .channel(`matches:${userId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'matches',
          filter: `user1_id=eq.${userId}`,
        },
        (payload) => onMatch(payload.new as Match),
      )
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'matches',
          filter: `user2_id=eq.${userId}`,
        },
        (payload) => onMatch(payload.new as Match),
      )
      .subscribe()
  },

  unmatch: async (matchId: string): Promise<void> => {
    const { error } = await supabase
      .from('matches')
      .delete()
      .eq('id', matchId)
    if (error) throw error
  },

  unsubscribeFromMatches: (channel: RealtimeChannel): void => {
    supabase.removeChannel(channel)
  },
}
