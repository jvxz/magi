<script lang="ts" setup>
import type { UMediaPickerGridSection } from './grid.vue'

import { injectMediaPickerContext } from './root.vue'

const { t } = useI18n()
const ctx = injectMediaPickerContext()
const { client } = useMatrixClient()
const { openDialog } = useGlobalDialog()

const recentStickers = useRoomRecentStickers(ctx.room)
const sections = computed(() => {
  const sections: UMediaPickerGridSection<Sticker>[] = []

  if (recentStickers.value.length) {
    sections.push({
      icon: ICON__RECENT,
      items: recentStickers.value,
      key: 'recents',
      label: t('ui.media_picker.recents'),
    })
  }

  const contextRoomIds = new Set(getPackScopeRoomIds(client.value, ctx.room.value))
  for (const pack of ctx.roomPackImages.packs.value) {
    const isEnabled =
      pack.type === 'room' ? contextRoomIds.has(pack.roomId) || toValue(ctx.userRoomPacks) : toValue(ctx.userPackImages)
    if (!isEnabled || !isPackUsableAs(pack, 'sticker')) continue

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
      avatarUrl: resolveImageUrl(pack.avatar_url, getResolveImageUrlOpts()),
      items: getStickerFromImagePack(pack),
      key: `pack-${pack.id}`,
      label: pack.display_name ?? fallbackLabel ?? pack.id,
    })
  }

  return sections
})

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
    :columns="4"
    :cell-size="84"
    :label="$t('ui.media_picker.sticker')"
    :item-title="s => s.name"
    :to-pick-item="sticker => ({ type: 'sticker', sticker })"
  >
    <template #cell="{ item: sticker }">
      <img
        :src="resolveImageUrl(sticker.url, getResolveImageUrlOpts()) ?? sticker.url"
        :alt="sticker.name"
        class="size-16"
        decoding="async"
        draggable="false"
      />
    </template>
  </UMediaPickerGrid>
</template>
