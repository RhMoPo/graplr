import { BlockedUser } from '../types/database'
import { supabase } from '../lib/supabase'

export const blockService = {
  blockUser: async (blockerId: string, blockedId: string): Promise<void> => {
    const { error } = await supabase
      .from('blocked_users')
      .insert({ blocker_id: blockerId, blocked_id: blockedId })
    if (error) throw error
  },

  unblockUser: async (blockerId: string, blockedId: string): Promise<void> => {
    const { error } = await supabase
      .from('blocked_users')
      .delete()
      .eq('blocker_id', blockerId)
      .eq('blocked_id', blockedId)
    if (error) throw error
  },

  getBlockedUsers: async (userId: string): Promise<string[]> => {
    const { data, error } = await supabase
      .from('blocked_users')
      .select('blocked_id')
      .eq('blocker_id', userId)
    if (error) throw error
    return (data ?? []).map((row: { blocked_id: string }) => row.blocked_id)
  },
}
