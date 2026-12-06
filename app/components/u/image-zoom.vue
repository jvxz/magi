<script lang="ts" setup>
import type { PrimitiveProps } from 'reka-ui'

export interface UImageZoomProps extends PrimitiveProps {
  class?: HTMLAttributes['class']
  payload: GlobalDialogMap['image']
  prevent?: boolean
}

const props = withDefaults(defineProps<UImageZoomProps>(), { as: 'button' })

const delegated = reactiveOmit(props, 'class', 'payload', 'prevent')

const { openDialog } = useGlobalDialog()
const handleClick = (e: Event) => {
  if (props.prevent) e.preventDefault()
  openDialog('image', props.payload)
}
</script>

<template>
  <Primitive
    v-bind="delegated"
    :type="as === 'button' ? 'button' : undefined"
    :class="cn('relative of-clip cursor-pointer', props.class)"
    data-slot="image-zoom"
    @click="handleClick"
  >
    <slot />
    <div aria-hidden="true" class="inset-0 absolute hover:bg-hover-overlay" />
  </Primitive>
</template>
