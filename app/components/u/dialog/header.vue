<script lang="ts" setup>
import type { PrimitiveProps } from 'reka-ui'

export type UDialogHeaderProps = PrimitiveProps & {
  class?: HTMLAttributes['class']
  withClose?: boolean
  closeDisabled?: boolean
  ui?: DefineClasses<'container' | 'closeButton'>
  variant?: DialogHeaderVariants['variant']
}

const props = withDefaults(defineProps<UDialogHeaderProps>(), { as: 'header', withClose: true })

const delegated = reactiveOmit(props, ['closeDisabled', 'withClose', 'class', 'ui'])
</script>

<template>
  <Primitive v-bind="delegated" :class="cn(dialogHeaderStyles({ variant }), props.class, ui?.container)">
    <slot />
    <DialogClose v-if="withClose" as-child>
      <UButton
        data-slot="dialog-header-close-button"
        variant="ghost"
        size="icon"
        :class="
          cn('opacity-70 inline-flex size-8 items-center justify-center absolute right-3.5 top-3.5', ui?.closeButton)
        "
        :disabled="closeDisabled"
      >
        <Icon :name="ICON__CLOSE" class="size-5" />
        <VisuallyHidden>{{ $t('common.close') }}</VisuallyHidden>
      </UButton>
    </DialogClose>
  </Primitive>
</template>
