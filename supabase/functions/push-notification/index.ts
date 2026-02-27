import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const supabaseUrl = Deno.env.get('SUPABASE_URL')!
const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
const supabase = createClient(supabaseUrl, supabaseServiceKey)

interface NotificationPayload {
  type: 'new_match' | 'new_message'
  record: Record<string, any>
}

interface ExpoPushMessage {
  to: string
  title: string
  body: string
  data?: Record<string, any>
  sound?: 'default'
}

async function getExpoPushTokens(userId: string): Promise<string[]> {
  const { data, error } = await supabase
    .from('push_tokens')
    .select('token')
    .eq('user_id', userId)
  if (error || !data) return []
  return data.map((row: { token: string }) => row.token)
}

async function getDisplayName(userId: string): Promise<string> {
  const { data } = await supabase
    .from('profiles')
    .select('display_name')
    .eq('id', userId)
    .single()
  return data?.display_name ?? 'Someone'
}

async function sendExpoPushNotifications(messages: ExpoPushMessage[]): Promise<void> {
  if (messages.length === 0) return

  await fetch('https://exp.host/--/api/v2/push/send', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(messages),
  })
}

async function handleNewMatch(record: Record<string, any>): Promise<void> {
  const { user1_id, user2_id, id: matchId } = record

  // Get both users' names
  const [name1, name2] = await Promise.all([
    getDisplayName(user1_id),
    getDisplayName(user2_id),
  ])

  // Get both users' tokens
  const [tokens1, tokens2] = await Promise.all([
    getExpoPushTokens(user1_id),
    getExpoPushTokens(user2_id),
  ])

  const messages: ExpoPushMessage[] = [
    ...tokens1.map((token) => ({
      to: token,
      title: "It's a Match! 🤙",
      body: `You and ${name2} want to roll!`,
      data: { type: 'new_match' as const, matchId },
      sound: 'default' as const,
    })),
    ...tokens2.map((token) => ({
      to: token,
      title: "It's a Match! 🤙",
      body: `You and ${name1} want to roll!`,
      data: { type: 'new_match' as const, matchId },
      sound: 'default' as const,
    })),
  ]

  await sendExpoPushNotifications(messages)
}

async function handleNewMessage(record: Record<string, any>): Promise<void> {
  const { match_id, sender_id, content } = record

  // Get the match to find the recipient
  const { data: match } = await supabase
    .from('matches')
    .select('user1_id, user2_id')
    .eq('id', match_id)
    .single()

  if (!match) return

  const recipientId = match.user1_id === sender_id ? match.user2_id : match.user1_id

  const [senderName, recipientTokens] = await Promise.all([
    getDisplayName(sender_id),
    getExpoPushTokens(recipientId),
  ])

  // Truncate message preview
  const preview = content.length > 100 ? content.substring(0, 97) + '...' : content

  const messages: ExpoPushMessage[] = recipientTokens.map((token) => ({
    to: token,
    title: senderName,
    body: preview,
    data: { type: 'new_message' as const, matchId: match_id },
    sound: 'default' as const,
  }))

  await sendExpoPushNotifications(messages)
}

Deno.serve(async (req) => {
  try {
    const payload: NotificationPayload = await req.json()

    if (payload.type === 'new_match') {
      await handleNewMatch(payload.record)
    } else if (payload.type === 'new_message') {
      await handleNewMessage(payload.record)
    }

    return new Response(JSON.stringify({ success: true }), {
      headers: { 'Content-Type': 'application/json' },
    })
  } catch (error) {
    console.error('Push notification error:', error)
    return new Response(JSON.stringify({ error: 'Internal error' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    })
  }
})
