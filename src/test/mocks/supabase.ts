// Chainable query builder mock for Supabase
type MockResult = { data: any; error: any }

let mockResult: MockResult = { data: null, error: null }
let mockRpcResult: MockResult = { data: null, error: null }

function createQueryBuilder() {
  const builder: any = {
    select: jest.fn().mockReturnThis(),
    insert: jest.fn().mockReturnThis(),
    update: jest.fn().mockReturnThis(),
    upsert: jest.fn().mockReturnThis(),
    delete: jest.fn().mockReturnThis(),
    eq: jest.fn().mockReturnThis(),
    neq: jest.fn().mockReturnThis(),
    is: jest.fn().mockReturnThis(),
    in: jest.fn().mockReturnThis(),
    or: jest.fn().mockReturnThis(),
    order: jest.fn().mockReturnThis(),
    limit: jest.fn().mockReturnThis(),
    range: jest.fn().mockReturnThis(),
    single: jest.fn(() => Promise.resolve(mockResult)),
    then: (resolve: any) => resolve(mockResult),
  }

  // Make the builder itself thenable so `await supabase.from(...).select(...)` works
  // The `single()` call resolves the promise. For queries without single(), we need
  // the chain to resolve via `.then`.
  // Override `then` so the builder is awaitable at any point
  Object.defineProperty(builder, 'then', {
    value: (onFulfilled?: any, onRejected?: any) => {
      return Promise.resolve(mockResult).then(onFulfilled, onRejected)
    },
    writable: true,
    configurable: true,
  })

  return builder
}

const mockSubscription = {
  unsubscribe: jest.fn(),
}

const mockChannel = {
  on: jest.fn().mockReturnThis(),
  subscribe: jest.fn().mockReturnThis(),
  send: jest.fn().mockResolvedValue('ok'),
}

export const mockSupabase = {
  from: jest.fn((_table: string) => createQueryBuilder()),
  rpc: jest.fn((_fn: string, _params?: Record<string, unknown>) => Promise.resolve(mockRpcResult)),
  auth: {
    signUp: jest.fn(),
    signInWithPassword: jest.fn(),
    signInWithOAuth: jest.fn(),
    signOut: jest.fn(),
    getSession: jest.fn(),
    getUser: jest.fn(),
    onAuthStateChange: jest.fn(() => ({ data: { subscription: mockSubscription } })),
  },
  storage: {
    from: jest.fn(() => ({
      upload: jest.fn(() => Promise.resolve({ error: null })),
      getPublicUrl: jest.fn(() => ({ data: { publicUrl: 'https://example.com/avatar.jpg' } })),
      remove: jest.fn(() => Promise.resolve({ error: null })),
    })),
  },
  channel: jest.fn(() => mockChannel),
  removeChannel: jest.fn(),
}

// Helpers for tests to set mock return values
export function setMockResult(data: any, error: any = null) {
  mockResult = { data, error }
}

export function setMockRpcResult(data: any, error: any = null) {
  mockRpcResult = { data, error }
}

export function resetMocks() {
  mockResult = { data: null, error: null }
  mockRpcResult = { data: null, error: null }

  // Reset all function mocks
  mockSupabase.from.mockClear()
  mockSupabase.rpc.mockClear()
  Object.values(mockSupabase.auth).forEach((fn) => {
    if (typeof fn === 'function' && 'mockClear' in fn) {
      ;(fn as jest.Mock).mockClear()
    }
  })
  mockSupabase.channel.mockClear()
  mockSupabase.removeChannel.mockClear()
  mockChannel.on.mockClear()
  mockChannel.subscribe.mockClear()
  mockChannel.send.mockClear()
}

export { mockChannel, mockSubscription }
