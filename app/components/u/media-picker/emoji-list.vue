<script lang="ts" setup>
import type { UMediaPickerGridSection } from './grid.vue'

import { injectMediaPickerContext } from './root.vue'

const { t } = useI18n()
const ctx = injectMediaPickerContext()
const { client } = useMatrixClient()
const { categories, isLoading, groupedEmojis } = useEmojibase()
const { unicodeByGroup } = useEmoji()
const { openDialog } = useGlobalDialog()

const recentEmojis = useRoomRecentEmojis(ctx.room)
const customSections = computed(() => {
  const opts = getResolveImageUrlOpts()

  const srcs = new Map<string, string | undefined>()
  const sections: UMediaPickerGridSection<Emoji>[] = []

  if (recentEmojis.value.length) {
    for (const emoji of recentEmojis.value) {
      if (emoji.type === 'custom') srcs.set(emoji.key, resolveImageUrl(emoji.url, opts))
    }

    sections.push({
      icon: ICON__RECENT,
      items: recentEmojis.value,
      key: 'recents',
      label: t('ui.media_picker.recents'),
    })
  }

  const contextRoomIds = new Set(getPackScopeRoomIds(client.value, ctx.room.value))
  for (const pack of ctx.roomPackImages.packs.value) {
    const isEnabled =
      pack.type === 'room' ? contextRoomIds.has(pack.roomId) || toValue(ctx.userRoomPacks) : toValue(ctx.userPackImages)
    if (!isEnabled || !isPackUsableAs(pack, 'emoticon')) continue

    const emojis = getEmojiFromImagePack(pack)
    for (const emoji of emojis) {
      if (emoji.type === 'custom') srcs.set(emoji.key, resolveImageUrl(emoji.url, opts))
    }

    const fallbackLabel =
      pack.type === 'room' ? resolveRoomName(client.value.getRoom(pack.roomId)!) : t('ui.media_picker.personal')
    const action =
      pack.type !== 'room' || isPackGlobal(client.value, pack)
        ? undefined
        : {
            icon: ICON__ADD,
            onClick: () => openDialog('enableImagePack', { pack }),
          }

    sections.push({
      action,
      avatarUrl: resolveImageUrl(pack.avatar_url, opts),
      items: emojis,
      key: `pack-${pack.id}`,
      label: pack.display_name ?? fallbackLabel ?? pack.id,
    })
  }

  return { sections, srcs }
})

const sections = computed(() => [
  // customs first
  ...customSections.value.sections,
  // then emojibase
  ...objectEntries(categories.value).map(
    ([key, category]) =>
      ({
        avatarUrl: getTwemojiUrl({
          unicode: groupedEmojis.value[key]![0]!.unicode,
        }),
        items: unicodeByGroup.value[key] ?? [],
        key: category.key,
        label: upperFirst(category.label),
      }) satisfies UMediaPickerGridSection<Emoji>,
  ),
])

const reducedMotion = usePreferredReducedMotion()
function getResolveImageUrlOpts() {
  return {
    allowDirectLinks: true,
    animated: reducedMotion.value !== 'reduce',
    baseUrl: client.value.getHomeserverUrl(),
    resizeMethod: 'scale',
    size: 'small',
  } satisfies ResolveImageUrlOpts
}
</script>

<template>
  <UMediaPickerGrid
    :sections
    :columns="9"
    :cell-size="32"
    :label="$t('ui.media_picker.emoji')"
    :loading="isLoading"
    :item-title="resolveEmojiReadableName"
    :to-pick-item="emoji => ({ type: 'emoji', emoji })"
  >
    <template #cell="{ item: emoji }">
      <img
        v-if="emoji.type === 'unicode'"
        :src="getTwemojiUrl(emoji.unicode)"
        :alt="emoji.unicode"
        class="size-4.5"
        decoding="async"
        draggable="false"
      />
      <img
        v-else
        :src="customSections.srcs.get(emoji.key)"
        :alt="emoji.shortcode"
        class="size-4.5 object-contain"
        decoding="async"
        draggable="false"
      />
    </template>
  </UMediaPickerGrid>
</template>
