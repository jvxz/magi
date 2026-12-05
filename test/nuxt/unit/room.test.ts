import { KnownMembership } from 'matrix-js-sdk'
import { describe, expect, it } from 'vitest'
import { mockClient } from '~~/test/utils/client'

import { getRoomAncestorSpaceIds, getRoomParentMap } from '~/utils/matrix/room'

describe('room', () => {
  const client = mockClient()
  const oldest = createMockRoom(client, { children: ['older'], id: 'oldest', isSpace: true })
  const older = createMockRoom(client, { children: ['old'], id: 'older', isSpace: true })
  const old = createMockRoom(client, { id: 'old' })

  const uid = client.getSafeUserId()
  oldest.addMember(uid, { membership: KnownMembership.Join })
  older.addMember(uid, { membership: KnownMembership.Join })
  old.addMember(uid, { membership: KnownMembership.Join })

  it('lists all valid parent spaces', () => {
    expect(getRoomParentMap(client)).toMatchInlineSnapshot(`
      Map {
        "older" => Set {
          "oldest",
        },
        "old" => Set {
          "older",
        },
      }
    `)
  })

  it("gets room's space IDs", () => {
    expect(getRoomSpaces(client, oldest.room)).toStrictEqual(new Set())
    expect(getRoomSpaces(client, old.room)).toStrictEqual(new Set(['older']))
    expect(getRoomSpaces(client, older.room)).toStrictEqual(new Set(['oldest']))
  })

  it("gets room's ancestor space IDs", () => {
    expect(getRoomAncestorSpaceIds(client, old.room)).toStrictEqual(new Set(['older', 'oldest']))
  })
})
