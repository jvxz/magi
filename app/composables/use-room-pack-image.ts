import type { Room } from 'matrix-js-sdk'

export function useRoomPackImage(roomIds: MaybeRefOrGetter<string[]>) {
  const { client } = useMatrixClient()
  const { getRevision } = useRoomRevisions()
  const { account: accountEmojis, unicode: unicodeEmojis } = useEmoji()
  const { account: accountStickers } = useSticker()
  const { allPacks } = useUserImagePacks()

  const roomPacks = computed(() => {
    // scope may come from m.space.child links in any joined space
    for (const room of client.value.getRooms()) {
      if (room.isSpaceRoom()) void getRevision(room.roomId)
    }
    for (const id of toValue(roomIds)) {
      void getRevision(id)
    }

    const rooms = toValue(roomIds)
      .map(id => getRoom(client.value, id))
      .filter(isDefined) as Room[]

    const imagePackEvents = rooms.flatMap(getRoomImagePacks)
    const formattedPacks = imagePackEvents.map(e => formatImagePack(e)).filter(isDefined) as ImagePack[]
    return formattedPacks
  })

  const roomEmojis = computed(() =>
    roomPacks.value.filter(p => isPackUsableAs(p, 'emoticon')).flatMap(getEmojiFromImagePack),
  )
  const roomStickers = computed(() =>
    roomPacks.value.filter(p => isPackUsableAs(p, 'sticker')).flatMap(getStickerFromImagePack),
  )

  // skip account packs already shown as room packs
  const packs = computed(() => {
    const roomPackIds = new Set(roomPacks.value.map(p => p.id))
    return [...roomPacks.value, ...allPacks.value.filter(p => !roomPackIds.has(p.id))]
  })

  const allEmojis = computed(() => {
    const seen = new Set<string>()
    const emojis: Emoji[] = []

    for (const e of [...roomEmojis.value, ...accountEmojis.value, ...unicodeEmojis.value]) {
      if (seen.has(e.key)) continue
      seen.add(e.key)
      emojis.push(e)
    }
    return emojis
  })

  const allStickers = computed(() => {
    const seen = new Set<string>()
    const stickers: Sticker[] = []

    for (const e of [...roomStickers.value, ...accountStickers.value]) {
      if (seen.has(e.key)) continue
      seen.add(e.key)
      stickers.push(e)
    }
    return stickers
  })

  const emojiMap = computed(() => emojiListToMap(allEmojis.value))
  const stickerMap = computed(() => stickerListToMap(allStickers.value))

  const getEmojiById = (id: string) => emojiMap.value.get(id)
  const getStickerById = (id: string) => stickerMap.value.get(id)

  const getEmojisByShortcode = (shortcode: string) => {
    const arr: Emoji[] = []
    for (const emoji of allEmojis.value) {
      if (emoji.type === 'unicode' && emoji.shortcodes.includes(shortcode)) {
        arr.push(emoji)
      } else if (emoji.type === 'custom' && emoji.shortcode === shortcode) {
        arr.push(emoji)
      }
    }
    return arr
  }

  const reactionMap = computed(() => {
    const map = new Map<Reaction, Emoji>()
    for (const emoji of allEmojis.value) {
      const reaction = emoji.type === 'unicode' ? emoji.unicode : emoji.url
      if (!map.has(reaction)) map.set(reaction, emoji)
    }
    return map
  })

  const getEmojiByReaction = (reaction: Reaction) => reactionMap.value.get(reaction)

  return {
    allEmojis,
    allStickers,
    emojiMap,
    getEmojiById,
    getEmojiByReaction,
    getEmojisByShortcode,
    getStickerById,
    packs,
    roomEmojis,
  }
}
