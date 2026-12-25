<script lang="ts" setup>
import type { SelectContentEmits, SelectContentProps } from 'reka-ui'

import { useForwardPropsEmits } from 'reka-ui'

import type { SortSelectOption } from './root.vue'

import { injectSortSelectContext } from './root.vue'

export type USortSelectContentProps = SelectContentProps & { class?: HTMLAttributes['class'] }
export type USortSelectContentEmits = SelectContentEmits

const props = defineProps<USortSelectContentProps>()
const emits = defineEmits<USortSelectContentEmits>()

const forwarded = useForwardPropsEmits(props, emits)

const { options } = injectSortSelectContext()

const { t } = useI18n()
const labels = computed<Record<SortSelectOption, string>>(() => ({
  'date-created': t('ui.sort.date_created'),
  'date-modified': t('ui.sort.date_modified'),
  enabled: t('ui.sort.enabled'),
  'last-active': t('ui.sort.last_active'),
  name: t('ui.sort.name'),
  verified: t('ui.sort.verified'),
}))
</script>

<template>
  <USelectContent v-bind="forwarded" data-slot="sort-select-content">
    <slot>
      <USelectItem v-for="option in options" :key="option" :value="option" data-slot="sort-select-item">
        <USelectItemText data-slot="sort-select-item-text">{{ labels[option] }}</USelectItemText>
      </USelectItem>
    </slot>
  </USelectContent>
</template>
