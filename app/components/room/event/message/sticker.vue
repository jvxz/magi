<script lang="ts" setup>
import type { ImageContent } from 'matrix-js-sdk'
import type { StickerEventContent } from 'matrix-js-sdk/lib/types'

import { injectEventListItemContext } from '../generic.vue'

const { event } = injectEventListItemContext()
const { content } = useEventContent<StickerEventContent>(event)

const url = useResolveImageUrl(() => content.value?.url, { size: 'full' })

const { openDialog } = useGlobalDialog()
</script>

<template>
  <div
    class="max-w-40 max-h-64"
    :style="{
      aspectRatio: content?.info.h && content.info.w ? `${content.info.w}/${content.info.h}` : '1 / 1',
    }"
  >
    <Img
      class="my-1 rounded cursor-pointer size-full"
      :alt="content?.body"
      :src="url"
      :width="content?.info?.w"
      :height="content?.info?.h"
      hash-type="blurhash"
      @click="content?.url && openDialog('image', { type: 'image', url: content.url, alt: content.body })"
    />
  </div>
</template>
