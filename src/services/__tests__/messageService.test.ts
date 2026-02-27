import { messageService } from '../messageService'
import { mockSupabase, setMockResult, resetMocks, mockChannel } from '../../test/mocks/supabase'
import { createMessage } from '../../test/factories'

beforeEach(() => {
  resetMocks()
})

describe('messageService', () => {
  describe('getMessages', () => {
    it('queries with correct matchId and pagination', async () => {
      const messages = [createMessage(), createMessage()]
      setMockResult(messages)

      const result = await messageService.getMessages('match-123', 25, 10)

      expect(mockSupabase.from).toHaveBeenCalledWith('messages')
      const builder = mockSupabase.from.mock.results[0].value
      expect(builder.select).toHaveBeenCalledWith('*')
      expect(builder.eq).toHaveBeenCalledWith('match_id', 'match-123')
      expect(builder.order).toHaveBeenCalledWith('created_at', { ascending: false })
      expect(builder.range).toHaveBeenCalledWith(10, 34) // offset to offset + limit - 1
    })

    it('uses default limit and offset', async () => {
      setMockResult([])

      await messageService.getMessages('match-123')

      const builder = mockSupabase.from.mock.results[0].value
      expect(builder.range).toHaveBeenCalledWith(0, 49) // default: 0 to 49
    })
  })

  describe('sendMessage', () => {
    it('inserts message with validated input', async () => {
      const matchId = '11111111-1111-4000-8000-000000000001'
      const senderId = '22222222-2222-4000-8000-000000000002'
      const content = 'Want to roll this weekend?'
      const message = createMessage({ match_id: matchId, sender_id: senderId, content })
      setMockResult(message)

      const result = await messageService.sendMessage(matchId, senderId, content)

      expect(mockSupabase.from).toHaveBeenCalledWith('messages')
      const builder = mockSupabase.from.mock.results[0].value
      expect(builder.insert).toHaveBeenCalledWith({
        match_id: matchId,
        sender_id: senderId,
        content,
      })
      expect(builder.select).toHaveBeenCalled()
      expect(builder.single).toHaveBeenCalled()
      expect(result).toEqual(message)
    })

    it('rejects empty content with Zod validation', async () => {
      await expect(
        messageService.sendMessage(
          '11111111-1111-4000-8000-000000000001',
          '22222222-2222-4000-8000-000000000002',
          '',
        ),
      ).rejects.toThrow()
    })

    it('rejects invalid UUID with Zod validation', async () => {
      await expect(
        messageService.sendMessage('not-a-uuid', 'also-not-uuid', 'hello'),
      ).rejects.toThrow()
    })
  })

  describe('subscribeToMessages', () => {
    it('sets up realtime channel for messages', () => {
      const callback = jest.fn()

      messageService.subscribeToMessages('match-123', callback)

      expect(mockSupabase.channel).toHaveBeenCalledWith('messages:match-123')
      expect(mockChannel.on).toHaveBeenCalledWith(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: 'match_id=eq.match-123',
        },
        expect.any(Function),
      )
      expect(mockChannel.subscribe).toHaveBeenCalled()
    })

    it('subscribes to UPDATE events when onMessageUpdate is provided', () => {
      const onMessage = jest.fn()
      const onMessageUpdate = jest.fn()

      messageService.subscribeToMessages('match-456', onMessage, onMessageUpdate)

      expect(mockSupabase.channel).toHaveBeenCalledWith('messages:match-456')
      expect(mockChannel.on).toHaveBeenCalledWith(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'messages',
          filter: 'match_id=eq.match-456',
        },
        expect.any(Function),
      )
    })
  })

  describe('markAsRead', () => {
    it('updates unread messages for the match', async () => {
      setMockResult(null)

      await messageService.markAsRead('match-123', 'user-456')

      expect(mockSupabase.from).toHaveBeenCalledWith('messages')
      const builder = mockSupabase.from.mock.results[0].value
      expect(builder.update).toHaveBeenCalledWith({ read_at: expect.any(String) })
      expect(builder.eq).toHaveBeenCalledWith('match_id', 'match-123')
      expect(builder.neq).toHaveBeenCalledWith('sender_id', 'user-456')
      expect(builder.is).toHaveBeenCalledWith('read_at', null)
    })
  })

  describe('broadcastTyping', () => {
    it('sends typing event to the correct channel', () => {
      messageService.broadcastTyping('match-123', 'user-456')

      expect(mockSupabase.channel).toHaveBeenCalledWith('typing:match-123')
      expect(mockChannel.send).toHaveBeenCalledWith({
        type: 'broadcast',
        event: 'typing',
        payload: { userId: 'user-456' },
      })
    })
  })

  describe('subscribeToTyping', () => {
    it('sets up broadcast listener for typing events', () => {
      const callback = jest.fn()

      messageService.subscribeToTyping('match-123', callback)

      expect(mockSupabase.channel).toHaveBeenCalledWith('typing:match-123')
      expect(mockChannel.on).toHaveBeenCalledWith(
        'broadcast',
        { event: 'typing' },
        expect.any(Function),
      )
      expect(mockChannel.subscribe).toHaveBeenCalled()
    })
  })
})
