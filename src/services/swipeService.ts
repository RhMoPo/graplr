import { Profile, Swipe, SwipeDirection } from '../types/database'
import { supabase } from '../lib/supabase'
import { z } from 'zod'

const swipeInputSchema = z.object({
  swiper_id: z.string().uuid(),
  swiped_id: z.string().uuid(),
  direction: z.enum(['left', 'right']),
})

export const swipeService = {
  getSwipeStack: async (userId: string, limit: number = 20): Promise<Profile[]> => {
    const { data, error } = await supabase.rpc('get_swipe_stack', {
      p_user_id: userId,
      p_limit: limit,
    })
    if (error) throw error
    return (data as Profile[]) ?? []
  },

  recordSwipe: async (
    swiperId: string,
    swipedId: string,
    direction: SwipeDirection,
  ): Promise<{ swipe: Swipe; isMatch: boolean }> => {
    const validated = swipeInputSchema.parse({
      swiper_id: swiperId,
      swiped_id: swipedId,
      direction,
    })

    const { data: swipe, error: swipeError } = await supabase
      .from('swipes')
      .insert(validated)
      .select()
      .single()
    if (swipeError) throw swipeError

    let isMatch = false
    if (direction === 'right') {
      const { data: matchData } = await supabase
        .from('matches')
        .select('id')
        .or(
          `and(user1_id.eq.${swiperId},user2_id.eq.${swipedId}),and(user1_id.eq.${swipedId},user2_id.eq.${swiperId})`,
        )
        .limit(1)
      isMatch = (matchData?.length ?? 0) > 0
    }

    return { swipe, isMatch }
  },
}
