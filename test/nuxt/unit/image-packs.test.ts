import { MatrixEvent } from 'matrix-js-sdk'
import { beforeEach, describe, expect, it } from 'vitest'
import { mockClient } from '~~/test/utils/client'

import { addUserRoomImagePacks, removeUserRoomImagePacks } from '~/utils/matrix/user'

const roomImagePackAccountData: UserRoomImagePackContent = {
  rooms: {
    room: {
      imagePack: {},
    },
    room3: {
      imagePack: {},
    },
    room4: {
      imagePack: {},
    },
  },
}

describe('image.ts', () => {
  const client = mockClient()

  beforeEach(() => {
    client.store.storeAccountDataEvents([
      new MatrixEvent({
        content: roomImagePackAccountData,
        type: AccountDataEvent.PoniesEmoteRooms,
      }),
    ])
  })

  it("adds room image packs to user's account data without overriding", () => {
    const content = getUserRoomImagePacks(client)
    const res = addUserRoomImagePacks(content, [
      { packIds: ['imagePack2'], roomId: 'room' },
      { packIds: ['imagePack3'], roomId: 'room' },
      { packIds: ['imagePack'], roomId: 'room2' },
    ])

    expect(res).toStrictEqual({
      rooms: {
        room: {
          imagePack: {},
          imagePack2: {},
          imagePack3: {},
        },
        room2: {
          imagePack: {},
        },
        room3: {
          imagePack: {},
        },
        room4: {
          imagePack: {},
        },
      },
    })
  })

  it("adds room image packs to user's account data from blank slate", () => {
    client.store.storeAccountDataEvents([
      new MatrixEvent({
        content: {},
        type: AccountDataEvent.PoniesEmoteRooms,
      }),
    ])

    const content = getUserRoomImagePacks(client)
    const res = addUserRoomImagePacks(content, [
      { packIds: ['imagePack'], roomId: 'room' },
      { packIds: ['imagePack'], roomId: 'room2' },
      { packIds: ['imagePack'], roomId: 'room3' },
    ])

    expect(res).toStrictEqual({
      rooms: {
        room: {
          imagePack: {},
        },
        room2: {
          imagePack: {},
        },
        room3: {
          imagePack: {},
        },
      },
    })
  })

  it("removes room image packs from user's account data", () => {
    const content = getUserRoomImagePacks(client)
    const res = removeUserRoomImagePacks(content, [{ packIds: ['imagePack'], roomId: 'room' }, { roomId: 'room4' }])

    expect(res).toStrictEqual({
      rooms: {
        room3: {
          imagePack: {},
        },
      },
    })
  })

  it("removes room image packs from user's account data, making rooms object blank", () => {
    const content = getUserRoomImagePacks(client)
    const res = removeUserRoomImagePacks(content, [{ roomId: 'room' }, { roomId: 'room3' }, { roomId: 'room4' }])

    expect(res).toStrictEqual({ rooms: {} })
  })
})
