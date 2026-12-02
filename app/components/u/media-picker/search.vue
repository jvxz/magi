<script lang="ts" setup>
import { getMediaPickerItemId, getMediaPickerItemKey, injectMediaPickerContext } from './root.vue'

export interface UMediaPickerSearchProps {
  class?: HTMLAttributes['class']
  ui?: DefineClasses<'wrapper' | 'input'>
  variant?: InputVariants['variant']
  disabled?: boolean
}

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<UMediaPickerSearchProps>(), { variant: 'top' })

const { activeItem, gridId, isInputFocused, onPick, scopeId, searchQuery, triggerInputMove, sectionList } =
  injectMediaPickerContext()

const inputEl = useTemplateRef('inputEl')
const { focused: isInputFocusedLocal } = useFocus(
  computed(() => inputEl.value),
  { initialValue: true },
)
syncRef(isInputFocusedLocal, isInputFocused)

onStartTyping(() => (isInputFocusedLocal.value = true))

function onKeydown(e: KeyboardEvent) {
  if (e.key === 'ArrowDown') {
    e.preventDefault()
    triggerInputMove({ dir: 'down' })
  } else if (e.key === 'Enter' && onPick) {
    if (activeItem.value) {
      e.preventDefault()
      e.stopPropagation()
      onPick(activeItem.value)
    }
  }
}
</script>

<template>
  <div
    :class="
      cn(
        'pr-(--media-picker-padding) pt-(--media-picker-padding)',
        !sectionList && 'pl-[var(--media-picker-padding)]',
        props.ui?.wrapper,
      )
    "
  >
    <input
      ref="inputEl"
      v-bind="$attrs"
      v-model="searchQuery"
      :disabled="props.disabled"
      :placeholder="($attrs.placeholder as string | undefined) ?? 'Search...'"
      role="combobox"
      :aria-controls="gridId"
      aria-expanded="true"
      aria-autocomplete="list"
      aria-label="Search emoji"
      :aria-activedescendant="activeItem ? getMediaPickerItemId(scopeId, getMediaPickerItemKey(activeItem)) : undefined"
      data-slot="media-picker-search"
      :class="cn(inputStyles({ variant }), props.class, props.ui?.input)"
      @keydown="onKeydown"
    />
  </div>
</template>
