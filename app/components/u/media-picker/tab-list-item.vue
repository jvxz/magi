<script lang="ts" setup>
import type { HTMLAttributes } from 'vue'

import type { UTabsTriggerProps } from '../tabs/trigger.vue'

export interface UMediaPickerTabListItemProps extends UTabsTriggerProps {
  class?: HTMLAttributes['class']
}

const props = withDefaults(defineProps<UMediaPickerTabListItemProps>(), {
  size: 'sm',
})
</script>

<template>
  <UTabsTrigger v-bind="props" data-slot="media-picker-tab-list-item">
    <slot />
  </UTabsTrigger>
</template>
