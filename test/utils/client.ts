import type { MatrixEvent } from 'matrix-js-sdk'

import { createClient, User } from 'matrix-js-sdk'
import { vi } from 'vitest'

import { DEFAULT_MOCK_NAMES, generateFakeHomeserver } from './factories'

interface MockClientOptions {
  userId?: string
  accountDataEvents?: MatrixEvent[]
}

export function mockClient({ accountDataEvents, userId = DEFAULT_MOCK_NAMES[0]! }: MockClientOptions = {}) {
  const baseClient = createClient({ baseUrl: generateFakeHomeserver() })
  const client = Object.assign(baseClient, {
    getJoinedRooms: () => baseClient.store.getRooms().map(r => r.roomId),
    getRoom: (id: string) => baseClient.store.getRooms().find(r => r.roomId === id) ?? null,
    getRooms: () => baseClient.store.getRooms(),
    getSafeUserId: () => userId,
    getUser: (id: string) => new User(id),
    getUserId: () => userId,
    redactEvent: vi.fn(),
    sendEvent: vi.fn(),
  })

  client.store.storeAccountDataEvents(accountDataEvents ?? [])

  useMatrixClient().client.value = client
  return client
}
