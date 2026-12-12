<script lang="ts" setup>
import type { HTMLAttributes } from 'vue'

import { useForwardElement } from 'reka-ui'

export interface UTableRootProps {
  class?: HTMLAttributes['class']
  variant?: StaticVariants['variant']
}

const props = withDefaults(defineProps<UTableRootProps>(), { variant: 'default' })

const { forwardRef, expose } = useForwardElement()
defineExpose(expose)
</script>

<template>
  <div :ref="forwardRef" :class="cn(staticBase({ variant }), 'rounded p-0 of-clip text-left *:w-full', props.class)">
    <table :data-variant="variant" data-slot="table-root" class="group/table table-auto">
      <slot />
    </table>
  </div>
</template>
