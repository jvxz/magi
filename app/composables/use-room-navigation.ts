export function useRoomNavigation() {
  const { client } = useMatrixClient()
  const currentSpaceId = useCurrentSpaceId()

  function getRoute(room: MaybeRoomOrId, via?: string[]) {
    return getRoomRoute(client.value, room, { currentSpace: currentSpaceId.value, via })
  }

  function navigateToRoom(room: MaybeRoomOrId, via?: string[]) {
    const to = getRoute(room, via)
    return to ? navigateTo(to) : undefined
  }

  return { getRoute, navigateToRoom }
}
