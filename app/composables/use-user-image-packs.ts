export const useUserImagePacks = createGlobalState(() => {
  const userPacksRaw = useAccountData(AccountDataEvent.PoniesUserEmotes)
  const roomPacksRaw = useAccountData(AccountDataEvent.PoniesEmoteRooms)

  const userEmotes = computed(() => formatImagePack(userPacksRaw.value))

  const { revisions } = useRoomRevisions()
  const roomPacks = computed(() => {
    if (!roomPacksRaw.value) return
    const roomPacks = new Map<string, ImagePack>()

    const { client } = useMatrixClient()
    const { rooms } = roomPacksRaw.value.getContent<UserRoomImagePackContent>()
    for (const [roomId, packs] of objectEntries(rooms ?? {})) {
      void revisions.get(roomId)

      const room = getRoom(client.value, roomId)
      if (!room) continue

      for (const packName of objectKeys(packs)) {
        const formattedPack = formatImagePack(getRoomImagePack(room, packName))
        if (!formattedPack) continue

        roomPacks.set(formattedPack.id, formattedPack)
      }
    }

    return roomPacks
  })

  const allPacks = computed(() => [
    ...(userEmotes.value ? [userEmotes.value] : []),
    ...(roomPacks.value?.values() ?? []),
  ])
  const allEmojiPacks = shallowRef<ImagePack[]>([])
  const allStickerPacks = shallowRef<ImagePack[]>([])

  watchEffect(() => {
    const emojis: ImagePack[] = []
    const stickers: ImagePack[] = []

    for (const pack of allPacks.value) {
      if (!pack || !pack.usage?.length) continue

      if (pack.usage.includes('emoticon')) emojis.push(pack)
      if (pack.usage.includes('sticker')) stickers.push(pack)
    }

    allEmojiPacks.value = emojis
    allStickerPacks.value = stickers
  })

  return { allEmojiPacks, allPacks, allStickerPacks, roomPacks, userEmotes }
})
