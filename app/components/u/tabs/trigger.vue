<script setup lang="ts">
import type { TabsTriggerProps } from 'reka-ui'

import { useForwardProps } from 'reka-ui'

import type { UButtonProps } from '../button.vue'

export type UTabsTriggerProps = TabsTriggerProps & UButtonProps & { class?: HTMLAttributes['class'] }

const props = withDefaults(defineProps<UTabsTriggerProps>(), {
  variant: 'ghost',
  size: 'default',
})

const delegated = reactiveOmit(props, 'class')

const forwarded = useForwardProps(delegated)
</script>

<template>
  <TabsTrigger
    v-bind="forwarded"
    :class="
      cn(
        interactiveBase({ variant, size }),
        'hover:(bg-hover) data-[state=checked]:(bg-selected hover:bg-selected text-foreground)',
        props.class,
      )
    "
  >
    <span class="truncate">
      <slot />
    </span>
  </TabsTrigger>
</template>
