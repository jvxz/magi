<script lang="ts" setup>
import type { HTMLAttributes } from 'vue'

import { injectMediaPickerContext } from './root.vue'

export interface UMediaPickerSectionListProps {
  class?: HTMLAttributes['class']
}

const props = defineProps<UMediaPickerSectionListProps>()

const { activeSection, setActiveSection, currentSections, searchQuery } = injectMediaPickerContext()

const sectionListValue = computed({
  get: () => activeSection.value?.key,
  set: (sectionKey: string) => {
    if (searchQuery.value) return

    const section = currentSections.value.find(s => s.key === sectionKey)
    if (section) setActiveSection.value(section, true)
  },
})
</script>

<template>
  <UToggleGroupRoot
    v-model:model-value="sectionListValue"
    :class="cn('shrink-0 border-r h-full w-12 flex flex-col gap-1 items-center py-2 rounded-none', props.class)"
    data-slot="media-picker-section-list"
  >
    <UToggleGroupItem
      v-for="section of currentSections"
      :value="section.key"
      size="icon"
      variant="ghost"
      :key="section.key"
      class="flex items-center justify-center"
    >
      <Img :src="section.avatarUrl" :alt="section.label" class="size-4" />
    </UToggleGroupItem>
  </UToggleGroupRoot>
</template>
