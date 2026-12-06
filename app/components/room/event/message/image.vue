<script lang="ts" setup>
import type { ImageContent } from 'matrix-js-sdk'

import { injectEventListItemContext } from '../generic.vue'

const { event } = injectEventListItemContext()
const { content } = useEventContent<ImageContent>(event)
const blurhash = computed(() => getImageBlurhash(content.value))

const url = useResolveImageUrl(() => content.value?.url, { size: 'full' })
</script>

<template>
  <UImageZoom
    v-if="content?.url"
    :payload="{ type: 'image', url: content.url, alt: content.body, blurhash }"
    class="my-1 rounded max-w-72"
  >
    <Img
      class="max-w-full block"
      :alt="content.body"
      :src="url"
      :width="content.info?.w"
      :height="content.info?.h"
      hash-type="blurhash"
      :blurhash="blurhash"
    />
  </UImageZoom>

  <Img
    v-else
    class="my-1 rounded max-w-72"
    :alt="content?.body"
    :src="url"
    :width="content?.info?.w"
    :height="content?.info?.h"
    hash-type="blurhash"
    :blurhash="blurhash"
  />
</template>
