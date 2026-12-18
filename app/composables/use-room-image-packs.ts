export function useRoomImagePacks(roomOrId: MaybeRefOrGetter<MaybeRoomOrId | undefined>) {
  return useRoomComputed(roomOrId, r =>
    r ? (getRoomImagePacks(r).map(formatImagePack).filter(isDefined) as RoomImagePack[]) : [],
  )
}
