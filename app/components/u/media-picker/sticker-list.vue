<script lang="ts" setup>
import type { UMediaPickerGridSection } from './grid.vue'

import { injectMediaPickerContext } from './root.vue'

const ctx = injectMediaPickerContext()

const { client } = useMatrixClient()
const reducedMotion = usePreferredReducedMotion()

const sections = computed(() => {
  const opts: ResolveImageUrlOpts = {
    allowDirectLinks: true,
    animated: reducedMotion.value !== 'reduce',
    baseUrl: client.value.getHomeserverUrl(),
    resizeMethod: 'scale',
    size: 'small',
  }

  const sections: UMediaPickerGridSection<Sticker>[] = []

  const contextRoomIds = new Set([...ctx.roomIds.value, ...ctx.spaceIds.value])
  for (const pack of ctx.roomPackImages.packs.value) {
    const isEnabled = pack.roomId
      ? contextRoomIds.has(pack.roomId) || toValue(ctx.userRoomPacks)
      : toValue(ctx.userPackImages)
    const isStickerPack = pack.usage?.includes('sticker')
    if (!isEnabled || !isStickerPack) continue

    const stickers = getStickerFromImagePack(pack).flatMap(s => ({
      ...s,
      url: resolveImageUrl(s.url, opts) ?? s.url,
    }))

    const fallbackLabel = pack.roomId ? client.value.getRoom(pack.roomId)?.name : 'Personal'
    sections.push({
      avatarUrl: resolveImageUrl(pack.avatar_url, opts),
      items: stickers,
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
      <img :src="sticker.url" :alt="sticker.name" class="size-16" decoding="async" draggable="false" />
    </template>
  </UMediaPickerGrid>
</template>
