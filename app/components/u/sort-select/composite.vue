<script lang="ts" setup>
import type { SelectContentProps } from 'reka-ui'

import { useForwardPropsEmits } from 'reka-ui'

import type { SortSelectModelValue, USortSelectRootProps } from './root.vue'
import type { USortSelectTriggerProps } from './trigger.vue'

export interface USortSelectCompositeEmits {
  'update:modelValue': [value: SortSelectModelValue]
}
export type USortSelectCompositeProps = USortSelectRootProps &
  USortSelectTriggerProps &
  Pick<SelectContentProps, 'collisionPadding' | 'sideOffset' | 'alignOffset' | 'align' | 'side'> & {
    ui?: DefineClasses<'trigger' | 'toggle' | 'content' | 'root'>
  }

const props = defineProps<USortSelectCompositeProps>()
const emits = defineEmits<USortSelectCompositeEmits>()

const delegated = reactiveOmit(props, [
  'size',
  'reference',
  'variant',
  'disabled',
  'collisionPadding',
  'sideOffset',
  'alignOffset',
  'ui',
])
const forwarded = useForwardPropsEmits(delegated, emits)
</script>

<template>
  <USortSelectRoot v-bind="forwarded" :class="ui?.root" :disabled data-slot="sort-select">
    <USortSelectTrigger :class="ui?.trigger" :variant :size :reference :disabled />
    <USortSelectContent :class="ui?.content" :side :align :collision-padding :align-offset :side-offset />
    <USortSelectDirToggle :class="ui?.toggle" :variant :size :disabled />
  </USortSelectRoot>
</template>
