<script lang="ts">
import type { TimelineScrollState } from '~/composables/use-timeline-pagination'

import { injectRoomInstanceContext } from './instance.vue'

const MAX_CACHED_ROOMS = 32

const scrollStates = new Map<string, TimelineScrollState>()
</script>

<script lang="ts" setup>
import { isEqual } from 'es-toolkit'
import { Direction, EventType } from 'matrix-js-sdk'

const { room: selectedRoom } = injectRoomInstanceContext()
// store room in separate ref to avoid instances in <KeepAlive /> from sharing the same room instance
const room = shallowRef(selectedRoom.value)

const containerRef = useTemplateRef('container')
const isPaginationBusy = ref(false)
const optimisticallyRedacted = useOptimisticRedactions()

const {
  events: roomEvents,
  isFullyLoaded,
  scrollEventsAsync,
} = useRoomEvents(room, {
  filter: [
    EventType.Reaction,
    EventType.RoomRedaction,
    EventType.RoomPowerLevels,
    e => e.isRedacted(),
    e => isEditEvent(e),
  ],
  isBusy: isPaginationBusy,
})
const events = computed(() => roomEvents.value.filter(e => !optimisticallyRedacted.has(e.getId()!)))

const loadOlder = async () => {
  await scrollEventsAsync(Direction.Backward).catch(err => console.warn('[event-list] backward pagination:', err))
}

const {
  backSentinel,
  captureState,
  forwardSentinel,
  isPaginating,
  reset,
  restoreState,
  window: paginationWindow,
} = useTimelinePagination(containerRef, {
  followTail: true,
  getKey: e => e.getTxnId() ?? e.getId()!,
  hasMore: dir => dir === 'backward' && !isFullyLoaded.value,
  initialState: () => room.value && scrollStates.get(room.value.roomId),
  onBeforePaginate: async dir => {
    if (dir === 'backward') await loadOlder()
  },
  pageSize: 20,
  source: events,
})

const settings = useSettings()
watch(
  () => ({ ...settings.value.messaging.visibleEventTypes }),
  async (current, prev) => {
    if (isEqual(current, prev)) return

    const state = captureState()
    if (!state || !(await restoreState(state))) await reset()
  },
)

watchEffect(() => {
  isPaginationBusy.value = isPaginating.value.backward || isPaginating.value.forward
})

const roomId = computed(() => room.value.roomId)
watch(
  () => selectedRoom.value.roomId,
  (_, prev) => {
    if (!prev || prev !== roomId.value) return

    const state = captureState()
    if (!state) return

    scrollStates.delete(prev)
    scrollStates.set(prev, state)
    if (scrollStates.size > MAX_CACHED_ROOMS) scrollStates.delete(scrollStates.keys().next().value!)
  },
  { flush: 'sync' },
)

const alive = useAlive()
whenever(alive, async () => {
  const saved = scrollStates.get(roomId.value)
  if (!saved || !(await restoreState(saved))) await reset()
})

const groupedEvents = useEventGrouping({
  events,
  eventsPaginated: paginationWindow,
})
</script>

<template>
  <RoomEventListProviders>
    <div
      ref="container"
      class="scroll-container grid h-[calc(100%-3rem)] w-full content-end absolute overflow-x-hidden overflow-y-scroll"
      data-testid="scroll-container"
      data-slot="event-list-container"
    >
      <div class="w-full" data-testid="scroll-container-wrapper">
        <div data-ignore class="h-4.25" />

        <RoomPaginateSkeleton v-if="!isFullyLoaded" />

        <div ref="backSentinel" data-ignore />

        <div
          v-for="(event, idx) in groupedEvents.events"
          :key="event.getId() ?? idx"
          :data-index="idx"
          :data-item-id="event.getTxnId() ?? event.getId()"
          :style="isTestMode() ? { height: `${(event as any)._size}px` } : undefined"
        >
          <RoomEventGeneric
            :event
            :grouped="groupedEvents.grouped[idx] !== false"
            :date-diffed="!!groupedEvents.dateDiffed[idx]"
          />
        </div>

        <div ref="forwardSentinel" data-ignore />

        <div data-ignore class="h-12" />
      </div>
    </div>
  </RoomEventListProviders>
</template>

<style scoped>
/* reset native scrollbar styling; breaks custom styling */
.scroll-container {
  scrollbar-color: auto;
}

.scroll-container::-webkit-scrollbar {
  width: 13px;
}

.scroll-container::-webkit-scrollbar-track {
  background-color: var(--surface);

  /* align to bottom of container  */
  margin-bottom: 3rem;
}

.scroll-container::-webkit-scrollbar-thumb {
  background-color: var(--muted-foreground);
  border-radius: 9999px;

  /* padding */
  border: 3px solid transparent;
  background-clip: content-box;
}
</style>
