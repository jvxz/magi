<script lang="ts" setup>
import type { UMediaPickerGridSection } from './grid.vue'

import { injectMediaPickerContext } from './root.vue'

const ctx = injectMediaPickerContext()

const { client } = useMatrixClient()
const reducedMotion = usePreferredReducedMotion()

const opts = computed<ResolveImageUrlOpts>(() => ({
  allowDirectLinks: true,
  animated: reducedMotion.value !== 'reduce',
  baseUrl: client.value.getHomeserverUrl(),
  resizeMethod: 'scale',
  size: 'small',
}))

const sections = computed(() => {
  const sections: UMediaPickerGridSection<Sticker>[] = []

  const contextRoomIds = new Set([...ctx.roomIds.value, ...ctx.spaceIds.value])
  for (const pack of ctx.roomPackImages.packs.value) {
    const isEnabled = pack.roomId
      ? contextRoomIds.has(pack.roomId) || toValue(ctx.userRoomPacks)
      : toValue(ctx.userPackImages)
    const isStickerPack = pack.usage?.includes('sticker')
    if (!isEnabled || !isStickerPack) continue

    const fallbackLabel = pack.roomId ? client.value.getRoom(pack.roomId)?.name : 'Personal'
    sections.push({
      avatarUrl: resolveImageUrl(pack.avatar_url, opts.value),
      items: getStickerFromImagePack(pack),
      key: `pack-${pack.id}`,
      label: pack.display_name ?? fallbackLabel ?? pack.id,
    })
  }

  return sections
})
</script>

<template>
  <UMediaPickerGrid
    :sections
    :columns="4"
    :cell-size="84"
    label="Sticker"
    :item-title="s => s.name"
    :to-pick-item="sticker => ({ type: 'sticker', sticker })"
  >
    <template #cell="{ item: sticker }">
      <img
        :src="resolveImageUrl(sticker.url, opts) ?? sticker.url"
        :alt="sticker.name"
        class="size-16"
        decoding="async"
        draggable="false"
      />
    </template>
  </UMediaPickerGrid>
</template>
