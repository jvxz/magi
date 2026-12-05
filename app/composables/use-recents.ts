import type { Room } from 'matrix-js-sdk'

interface RecentsItem {
  usageCount: number
  lastUsed: number
}

const createRecentsComposable = (storageKey: string, initialValue = new Map<string, RecentsItem>()) =>
  createGlobalState(() => {
    const recentItems = useScopedLocalStorage(storageKey, initialValue, { shallow: true })

    const sortedItems = computed(() =>
      orderBy(
        Array.from(recentItems.value, ([key, v]) => ({ key, ...v })),
        ['usageCount', 'lastUsed'],
        ['desc', 'desc'],
      ),
    )

    function bump(key: string) {
      const prev = recentItems.value.get(key)

      recentItems.value.set(key, {
        lastUsed: Date.now(),
        usageCount: (prev?.usageCount ?? 0) + 1,
      })

      triggerRef(recentItems)
    }

    return { bump, recentItems, sortedItems }
  })

export const useRecentEmojis = createRecentsComposable('recentEmojis')
export function useRoomRecentEmojis(room: MaybeRefOrGetter<Room>) {
  const { client } = useMatrixClient()
  const { sortedItems } = useRecentEmojis()
  const { getEmojiById } = useRoomPackImage(() => getPackScopeRoomIds(client.value, toValue(room)))

  return computed(() => sortedItems.value.map(r => getEmojiById(r.key)).filter(isDefined) as Emoji[])
}

export const useRecentStickers = createRecentsComposable('recentStickers')
export function useRoomRecentStickers(room: MaybeRefOrGetter<Room>) {
  const { client } = useMatrixClient()
  const { sortedItems } = useRecentStickers()
  const { getStickerById } = useRoomPackImage(() => getPackScopeRoomIds(client.value, toValue(room)))

  return computed(() => sortedItems.value.map(r => getStickerById(r.key)).filter(isDefined) as Sticker[])
}

export const useRecentReactions = createRecentsComposable(
  'recentReactions',
  new Map(GENERAL__DEFAULT_RECENT_REACTIONS.map(e => [getHexcodeFromUnicode(e), { lastUsed: 0, usageCount: 0 }])),
)
export function useRoomRecentReactions(room: MaybeRefOrGetter<Room>) {
  const { client } = useMatrixClient()
  const { sortedItems } = useRecentReactions()
  const { getEmojiById } = useRoomPackImage(() => getPackScopeRoomIds(client.value, toValue(room)))

  return computed(() => sortedItems.value.map(r => getEmojiById(r.key)).filter(isDefined) as Emoji[])
}
