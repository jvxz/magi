<script lang="ts" setup>
import type { HTMLAttributes } from 'vue'

import type { UTabsListProps } from '../tabs/list.vue'
import type { UTabsRootEmits, UTabsRootProps } from '../tabs/root.vue'

import { injectMediaPickerContext } from './root.vue'

export interface UMediaPickerTabListProps extends UTabsRootProps, UTabsListProps {
  class?: HTMLAttributes['class']
}

const props = defineProps<UMediaPickerTabListProps>()
const { activeTab, searchQuery } = injectMediaPickerContext()

onMounted(() => (activeTab.value = props.defaultValue))

const delegated = reactiveOmit(props, ['loop', 'modelValue'])
</script>

<template>
  <UTabsRoot
    v-bind="delegated"
    :class="cn('border-b', props.class)"
    @before-update:model-value="() => (searchQuery = '')"
    @update:model-value="v => (activeTab = v)"
    data-slot="media-picker-tab-list"
  >
    <UTabsList :loop class="bg-transparent border-transparent gap-1">
      <slot />
    </UTabsList>
  </UTabsRoot>
</template>
