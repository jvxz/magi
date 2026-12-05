<script lang="ts">
import type { EventHookOn, EventHookTrigger } from '@vueuse/core'
import type { Room } from 'matrix-js-sdk'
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

export function getMediaPickerItemId(scopeId: string, key: string) {
  return `${scopeId}-${key}`
}

export interface MediaPickerContext {
  activeItem: Ref<MediaPickerItem | undefined>
  activeCellId: Ref<string | undefined>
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
  room: Ref<Room>
  roomPackImages: ReturnType<typeof useRoomPackImage>
  triggerSectionAction: EventHookTrigger<UMediaPickerRootEmits['sectionAction']>
}

export const [injectMediaPickerContext, provideMediaPickerContext] =
  createContext<MediaPickerContext>('UMediaPickerRoot')

export interface UMediaPickerRootProps extends PrimitiveProps {
  class?: HTMLAttributes['class']
  padding?: number
  userPackImages?: boolean
  userRoomPacks?: boolean
  room: Room
  sectionList?: boolean
}

export interface UMediaPickerRootEmits {
  pick: [item: MediaPickerItem]
  sectionAction: [section: MediaPickerActiveSection]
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
const sectionActionHook = createEventHook<UMediaPickerRootEmits['sectionAction']>()
sectionActionHook.on(section => {
  emits('sectionAction', section)
})

const activeItem = shallowRef<MediaPickerItem>()
const activeCellId = shallowRef<string>()
const activeSection = shallowRef<UMediaPickerGridSection<any>>()
const currentSections = shallowRef<UMediaPickerGridSection<any>[]>([])
const activeTab = shallowRef<StringOrNumber>()
const setActiveSection = shallowRef<(section: MediaPickerActiveSection, scroll: boolean) => void>(() => {})
const searchQuery = shallowRef('')
const scopeId = useId()
const gridId = `${scopeId}-grid`

const isInputFocused = shallowRef(false)

const { client } = useMatrixClient()
const roomPackImages = useRoomPackImage(() => getPackScopeRoomIds(client.value, props.room))

watch(searchQuery, q => {
  if (q) activeSection.value = undefined
})

provideMediaPickerContext({
  activeCellId,
  activeItem,
  activeSection,
  activeTab,
  currentSections,
  gridId,
  isInputFocused,
  onInputMove: inputMoveHook.on,
  onPick: item => emits('pick', item),
  room: toRef(props, 'room'),
  roomPackImages,
  scopeId,
  searchQuery,
  sectionList: toRef(props, 'sectionList'),
  setActiveSection,
  triggerInputMove: inputMoveHook.trigger,
  triggerSectionAction: sectionActionHook.trigger,
  userPackImages: toRef(props, 'userPackImages'),
  userRoomPacks: toRef(props, 'userRoomPacks'),
})
</script>

<template>
  <Primitive
    :as="props.as"
    :as-child="props.asChild"
    :class="cn(popoverContentBase(), 'p-0 h-96 w-102 flex flex-col gap-0 *:shrink-0 select-none', props.class)"
    :style="{ '--media-picker-padding': `${props.padding}rem` }"
    data-slot="media-picker-root"
  >
    <slot name="tab-list" />

    <div class="flex flex-1 gap-2">
      <UMediaPickerSectionList v-if="sectionList" />
      <div class="flex flex-col gap-[calc(var(--media-picker-padding)*1.25)] w-full">
        <slot :active-tab />
      </div>
    </div>
  </Primitive>
</template>
