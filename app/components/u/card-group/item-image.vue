<script lang="ts" setup>
import type { PrimitiveProps } from 'reka-ui'

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<UCardGroupItemImageProps>(), { as: 'img' })

export interface UCardGroupItemImageProps extends PrimitiveProps {
  class?: HTMLAttributes['class']
  dialog?: GlobalDialogMap['image']
  prevent?: boolean
}

const box = 'size-10 rounded-sm aspect-square shrink-0'
</script>

<template>
  <UImageZoom v-if="dialog" :payload="dialog" :prevent :class="cn(box, props.class)" data-slot="card-group-image">
    <Primitive :as :as-child class="size-full object-cover" v-bind="$attrs">
      <slot />
    </Primitive>
  </UImageZoom>

  <Primitive
    v-else
    :as
    :as-child
    :class="cn(box, 'object-cover', props.class)"
    data-slot="card-group-image"
    v-bind="$attrs"
  >
    <slot />
  </Primitive>
</template>
