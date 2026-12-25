<script lang="ts" setup>
import type { UseDropZoneOptions } from '@vueuse/core'
import type { VariantProps } from 'tailwind-variants'

import { useForwardPropsEmits } from 'reka-ui'

export interface UDropZoneProps extends Omit<UseDropZoneOptions, 'onDrop' | 'onEnter' | 'onLeave' | 'onOver'> {
  class?: HTMLAttributes['class']
  scale?: VariantProps<typeof variants>['scale']
  label?: string
  disabled?: boolean
}
export interface UDropZoneEmits {
  drop: Parameters<NonNullable<UseDropZoneOptions['onDrop']>>
  enter: Parameters<NonNullable<UseDropZoneOptions['onEnter']>>
  leave: Parameters<NonNullable<UseDropZoneOptions['onLeave']>>
  over: Parameters<NonNullable<UseDropZoneOptions['onOver']>>
}

const props = withDefaults(defineProps<UDropZoneProps>(), {
  scale: 'default',
})
const emits = defineEmits<UDropZoneEmits>()

const variants = tv({
  base: 'size-full border-primary',
  variants: {
    scale: {
      default: 'border-4 text-sm',
      sm: 'border-2 text-xs',
    },
  },
})

const slot = useTemplateRef('slot')
const innerElement = computed(() => slot.value?.$el as HTMLElement | undefined)

const innerElementBounding = useElementBounding(innerElement)

const dropzone = useDropZone(innerElement, {
  ...props,
  onDrop: (...e) => {
    if (props.disabled) return
    emits('drop', ...e)
  },
  onEnter: (...e) => {
    if (props.disabled) return
    innerElementBounding.update()
    emits('enter', ...e)
  },
  onLeave: (...e) => {
    if (props.disabled) return
    emits('leave', ...e)
  },
  onOver: (...e) => {
    if (props.disabled) return
    emits('over', ...e)
  },
})

const forwarded = useForwardPropsEmits(props)
defineExpose(dropzone)
</script>

<template>
  <Slot v-bind="forwarded" ref="slot" data-slot="drop-zone">
    <slot />
  </Slot>

  <Teleport to="body">
    <div
      v-if="dropzone.isOverDropZone.value && !disabled"
      :class="cn('fixed inset-0 pointer-events-none z-overlay p-2 bg-overlay', props.class)"
      :style="{
        width: `${innerElementBounding.width.value}px`,
        height: `${innerElementBounding.height.value}px`,
        top: `${innerElementBounding.top.value}px`,
        left: `${innerElementBounding.left.value}px`,
      }"
      data-slot="drop-zone-overlay"
    >
      <div :class="cn(variants({ scale }), 'rounded grid place-items-center')">
        <UBadge variant="default" :size="scale === 'default' ? 'default' : 'sm'">
          {{ props.label ?? $t('ui.drop_files') }}
        </UBadge>
      </div>
    </div>
  </Teleport>
</template>
