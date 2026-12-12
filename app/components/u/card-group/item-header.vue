<script lang="ts" setup>
import type { UCardHeaderProps } from '../card/header.vue'

export interface UCardGroupItemHeaderProps extends UCardHeaderProps {}

const props = defineProps<UCardGroupItemHeaderProps>()

const delegated = reactiveOmit(props, ['class'])
</script>

<template>
  <UCardHeader v-bind="delegated" :class="cn('max-h-10', props.class)" data-slot="card-group-item-header">
    <slot />
  </UCardHeader>
</template>
