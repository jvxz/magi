import type { Room } from 'matrix-js-sdk'

export interface RoomAxes {
  directRoomIds: ReadonlySet<string>
  inSpaceRoomIds: ReadonlySet<string>
}

export function useRooms(
  predicate: (room: Room, axes: RoomAxes) => boolean,
  opts?: {
    excludeUnjoined?: MaybeRefOrGetter<boolean>
  },
) {
  const { excludeUnjoined = true } = opts ?? {}
  const { client } = useMatrixClient()

  return useMatrixComputed(['onSync', 'onRoom', 'onRoomMyMembership'], () => {
    const directRoomIds = new Set(getDirectRooms(client.value).map(d => d.roomId))
    const inSpaceRoomIds = getInSpaceRoomIds(client.value)

    return client.value
      .getRooms()
      .filter(
        room =>
          (toValue(excludeUnjoined) ? isJoined(room) : true) && predicate(room, { directRoomIds, inSpaceRoomIds }),
      )
  })
}
