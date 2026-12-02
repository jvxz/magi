<script lang="ts">
import type { EventHookOn, EventHookTrigger } from '@vueuse/core'
import type { PrimitiveProps, StringOrNumber } from 'reka-ui'

import type { UMediaPickerGridSection } from './grid.vue'

type Dir = 'up' | 'down' | 'left' | 'right'

export interface InputMoveEvent {
  dir: Dir
}

export type MediaPickerItem = { type: 'emoji'; emoji: Emoji } | { type: 'sticker'; sticker: Sticker }

export interface MediaPickerActiveSection {
  label: string
  key: string
  avatarUrl?: string
}

export interface MediaPickerGridItem {
  key: string
  terms: string
}

export function getMediaPickerItemKey(item: MediaPickerItem) {
  return item.type === 'emoji' ? item.emoji.key : item.sticker.key
}

export function getMediaPickerItemId(scopeId: string, key: string) {
  return `${scopeId}-${key}`
}

export interface MediaPickerContext {
  activeItem: Ref<MediaPickerItem | undefined>
  activeSection: ShallowRef<MediaPickerActiveSection | undefined>
  activeTab: Ref<StringOrNumber | undefined>
  setActiveSection: Ref<(section: MediaPickerActiveSection, scroll: boolean) => void>
  currentSections: Ref<UMediaPickerGridSection<any>[]>
  searchQuery: Ref<string>
  sectionList: Ref<boolean>
  isInputFocused: Ref<boolean>
  scopeId: string
  gridId: string
  onInputMove: EventHookOn<InputMoveEvent>
  triggerInputMove: EventHookTrigger<InputMoveEvent>
  onPick?: (item: MediaPickerItem) => void
  userPackImages: Ref<boolean>
  userRoomPacks: Ref<boolean>
  roomIds: Ref<string[]>
  spaceIds: Ref<string[]>
  roomPackImages: ReturnType<typeof useRoomPackImage>
}

export const [injectMediaPickerContext, provideMediaPickerContext] =
  createContext<MediaPickerContext>('UMediaPickerRoot')

export interface UMediaPickerRootProps extends PrimitiveProps {
  class?: HTMLAttributes['class']
  padding?: number
  userPackImages?: boolean
  userRoomPacks?: boolean
  roomIds?: string[]
  spaceIds?: string[]
  sectionList?: boolean
}

export interface UMediaPickerRootEmits {
  pick: [item: MediaPickerItem]
}
</script>

<script lang="ts" setup>
const props = withDefaults(defineProps<UMediaPickerRootProps>(), {
  padding: 0.625,
  sectionList: true,
  userPackImages: true,
  userRoomPacks: true,
})
const emits = defineEmits<UMediaPickerRootEmits>()

const inputMoveHook = createEventHook<InputMoveEvent>()

const activeItem = shallowRef<MediaPickerItem>()
const activeSection = shallowRef<UMediaPickerGridSection<any>>()
const currentSections = shallowRef<UMediaPickerGridSection<any>[]>([])
const activeTab = shallowRef<StringOrNumber>()
const setActiveSection = shallowRef<(section: MediaPickerActiveSection, scroll: boolean) => void>(() => {})
const searchQuery = shallowRef('')
const scopeId = useId()
const gridId = `${scopeId}-grid`

const isInputFocused = shallowRef(false)

const roomPackImages = useRoomPackImage(() => [...(props.roomIds ?? []), ...(props.spaceIds ?? [])])

watch(searchQuery, q => {
  if (q) activeSection.value = undefined
})

provideMediaPickerContext({
  activeItem,
  activeSection,
  activeTab,
  currentSections,
  gridId,
  isInputFocused,
  onInputMove: inputMoveHook.on,
  onPick: item => emits('pick', item),
  roomIds: toRef(() => props.roomIds ?? []),
  roomPackImages,
  scopeId,
  searchQuery,
  sectionList: toRef(props, 'sectionList'),
  setActiveSection,
  spaceIds: toRef(() => props.spaceIds ?? []),
  triggerInputMove: inputMoveHook.trigger,
  userPackImages: toRef(props, 'userPackImages'),
  userRoomPacks: toRef(props, 'userRoomPacks'),
})
</script>

<template>
  <Primitive
    :as="props.as"
    :as-child="props.asChild"
    :class="cn(popoverContentBase(), 'p-0 h-96 w-102 flex flex-col gap-0 *:shrink-0', props.class)"
    :style="{ '--media-picker-padding': `${props.padding}rem` }"
    data-slot="media-picker-root"
  >
    <slot name="tab-list" />

    <div class="flex flex-1 gap-2">
      <UMediaPickerSectionList v-if="sectionList" />
      <div class="gap-[calc(var(--media-picker-padding)*1.25)] flex-col flex w-full">
        <slot :active-tab />
      </div>
    </div>
  </Primitive>
</template>
