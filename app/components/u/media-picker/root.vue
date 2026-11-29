<script lang="ts">
import type { EventHookOn, EventHookTrigger } from '@vueuse/core'
import type { PrimitiveProps } from 'reka-ui'

type Dir = 'up' | 'down' | 'left' | 'right'

export interface InputMoveEvent {
  dir: Dir
}

export interface MediaPickerContext {
  activeEmoji: Ref<Emoji | undefined>
  searchQuery: Ref<string>
  isInputFocused: Ref<boolean>
  scopeId: string
  gridId: string
  onInputMove: EventHookOn<InputMoveEvent>
  triggerInputMove: EventHookTrigger<InputMoveEvent>
  onPick?: (emoji: Emoji) => void
  userEmojis: Ref<boolean>
  userRoomPacks: Ref<boolean>
  roomIds: Ref<string[]>
  spaceIds: Ref<string[]>
  roomEmoji: ReturnType<typeof useRoomEmoji>
}

export const [injectMediaPickerContext, provideMediaPickerContext] =
  createContext<MediaPickerContext>('UMediaPickerRoot')

export interface UMediaPickerRootProps extends PrimitiveProps {
  class?: HTMLAttributes['class']
  padding?: number
  userEmojis?: boolean
  userRoomPacks?: boolean
  roomIds?: string[]
  spaceIds?: string[]
}

export interface UMediaPickerRootEmits {
  pick: [emoji: Emoji]
}
</script>

<script lang="ts" setup>
const props = withDefaults(defineProps<UMediaPickerRootProps>(), {
  padding: 0.625,
  userEmojis: true,
  userRoomPacks: true,
})
const emits = defineEmits<UMediaPickerRootEmits>()

const inputMoveHook = createEventHook<InputMoveEvent>()

const activeEmoji = shallowRef<Emoji>()
const searchQuery = shallowRef('')
const scopeId = useId()
const gridId = `${scopeId}-grid`

const isInputFocused = shallowRef(false)

const roomEmoji = useRoomEmoji(() => [...(props.roomIds ?? []), ...(props.spaceIds ?? [])])

provideMediaPickerContext({
  activeEmoji,
  gridId,
  isInputFocused,
  onInputMove: inputMoveHook.on,
  onPick: emoji => emits('pick', emoji),
  roomEmoji,
  roomIds: toRef(() => props.roomIds ?? []),
  scopeId,
  searchQuery,
  spaceIds: toRef(() => props.spaceIds ?? []),
  triggerInputMove: inputMoveHook.trigger,
  userEmojis: toRef(props, 'userEmojis'),
  userRoomPacks: toRef(props, 'userRoomPacks'),
})
</script>

<template>
  <Primitive
    :as="props.as"
    :as-child="props.asChild"
    :class="cn(popoverContentBase(), 'p-0 flex h-96 w-102', props.class)"
    :style="{ '--media-picker-padding': `${props.padding}rem` }"
    data-slot="media-picker-root"
  >
    <div class="shrink-0 bg-black h-full w-12">test</div>
    <div class="gap-[calc(var(--media-picker-padding)*1.25)] flex-col flex w-full">
      <slot />
    </div>
  </Primitive>
</template>
