<script lang="ts" setup>
import type { HTMLAttributes } from 'vue'

import { Transition } from 'vue'

import { Slot } from '#components'

import type { UCardRootProps } from '../card/root.vue'

export interface UDialogUnsavedChangesProps extends UCardRootProps {
  class?: HTMLAttributes['class']
  sourceHasChanges?: boolean
  isLoading?: boolean
  transition?: boolean
  show?: boolean
}

const props = withDefaults(defineProps<UDialogUnsavedChangesProps>(), { transition: true })
const emit = defineEmits<{ reset: []; confirm: [] }>()

const delegated = reactiveOmit(props, 'class', 'sourceHasChanges', 'isLoading')

const card = useTemplateRef('card')
let flash: Animation | undefined

const animatePrevent = () => {
  const el = card.value?.$el as HTMLElement | undefined
  if (!el) return

  flash ??= el.animate([{ borderColor: 'var(--danger)' }, {}], { duration: 1000, easing: 'linear' })
  flash.currentTime = 0
  flash.play()
}

defineExpose({ animatePrevent })
</script>

<template>
  <Transition :name="props.transition ? (props.show ? 'flip-up' : 'flip-down') : undefined">
    <UCardRoot
      v-if="show"
      v-bind="delegated"
      ref="card"
      :class="cn('absolute bottom-4 left-1/2 -translate-x-1/2 w-3/4 h-12 rounded px-2 flex items-center', props.class)"
      data-slot="dialog-unsaved-changes"
    >
      <div class="flex w-full items-center justify-between">
        <div class="flex gap-2 items-center">
          <span class="text-sm font-medium ps-1">There are unsaved changes</span>
          <UTooltipRoot v-if="sourceHasChanges">
            <UTooltipTrigger as-child>
              <Icon :name="ICON__WARNING" class="text-warn" />
            </UTooltipTrigger>

            <UTooltipContent class="text-center w-xs">
              <span>Confirming will override changes that were made while you were editing</span>
            </UTooltipContent>
          </UTooltipRoot>
        </div>

        <div class="flex gap-2 items-center">
          <UButton :disabled="isLoading" variant="ghost-raised" @click="emit('reset')">Reset</UButton>
          <UButton :is-loading="isLoading" variant="default" @click="emit('confirm')">
            <span>Confirm</span>
          </UButton>
        </div>
      </div>
    </UCardRoot>
  </Transition>
</template>
