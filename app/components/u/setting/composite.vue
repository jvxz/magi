<script lang="ts" setup>
import type { USettingRootProps } from './root.vue'

export interface USettingCompositeProps extends USettingRootProps {
  label?: string
  description?: string
  isLoading?: boolean
}

const props = defineProps<USettingCompositeProps>()

const delegated = reactiveOmit(props, ['label', 'description'])
</script>

<template>
  <USettingRoot v-slot="{ id }" v-bind="delegated">
    <USettingHeader v-if="label || description || $slots.label || $slots.description">
      <slot v-if="label || $slots.label" name="label">
        <USettingTitle>
          <span>{{ label }}</span>
          <USpinner v-if="isLoading" class="h-0.75lh" />
        </USettingTitle>
      </slot>

      <slot v-if="description || $slots.description" name="description">
        <USettingDescription v-if="description">{{ description }}</USettingDescription>
      </slot>
    </USettingHeader>

    <slot :id />
  </USettingRoot>
</template>
