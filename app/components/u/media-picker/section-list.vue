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

const container = useTemplateRef<HTMLElement>('container')
watch(activeSection, section => {
  if (!section) return

  const sectionEl = unrefElement(container)?.querySelector(`[data-key="${CSS.escape(section.key)}"]`)
  if (sectionEl) sectionEl.scrollIntoView({ block: 'nearest', inline: 'nearest' })
})
</script>

<template>
  <UToggleGroupRoot
    ref="container"
    v-model:model-value="sectionListValue"
    :class="
      cn(
        'shrink-0 border-r w-12 h-full flex items-center gap-1 flex-col py-2 rounded-none overflow-y-auto scrollbar-none',
        props.class,
      )
    "
    data-slot="media-picker-section-list"
  >
    <UToggleGroupItem
      v-for="section of currentSections"
      :key="section.key"
      :data-key="section.key"
      :value="section.key"
      size="icon"
      :title="section.label"
      variant="ghost"
      class="flex items-center justify-center"
    >
      <Img v-if="section.avatarUrl" :src="section.avatarUrl" :alt="section.label" class="size-4" />
      <Icon v-else-if="section.icon" :name="section.icon" class="size-4" />
      <p v-else>{{ section.label.charAt(0).toUpperCase() }}</p>
    </UToggleGroupItem>
  </UToggleGroupRoot>
</template>
