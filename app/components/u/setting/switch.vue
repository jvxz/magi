<script lang="ts" setup>
import type { USettingCompositeProps } from './composite.vue'

export interface USettingSwitchProps extends USettingCompositeProps {
  modelValue?: boolean
  variant?: StaticVariants['variant']
}
export interface USettingSwitchEmits {
  'update:modelValue': [value: boolean]
}

const props = defineProps<USettingSwitchProps>()
const emits = defineEmits<USettingSwitchEmits>()

const delegated = reactiveOmit(props, ['modelValue', 'variant'])
const modelValue = useVModel(props, 'modelValue', emits, { passive: true })
</script>

<template>
  <USettingComposite v-bind="delegated" data-slot="setting-switch">
    <template v-if="$slots.description" #description>
      <slot name="description" />
    </template>

    <template #default="{ id }">
      <USwitch :id v-model="modelValue" :variant />
    </template>
  </USettingComposite>
</template>
