export function useRoomMemberCount(roomOrId: MaybeRefOrGetter<MaybeRoomOrId | undefined>) {
  const room = useRoom(roomOrId)

  const summaryEpoch = shallowRef(0)
  useRoomHooks(room, { onSummary: () => summaryEpoch.value++ })

  return useMatrixComputed('onRoomMembership', () => {
    void summaryEpoch.value
    return room.value?.getJoinedMemberCount()
  })
}
