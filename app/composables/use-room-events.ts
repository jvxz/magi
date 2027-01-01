import type { EventTimelineSet, MatrixEvent, Room } from 'matrix-js-sdk'

import { Direction } from 'matrix-js-sdk'

const BATCH_SIZE = 80

const roomEventsFullyLoadedSet = reactive(new Set<string>())
const roomEventsBackfilledSet = reactive(new Set<string>())
const eventVersions = shallowReactive(new Map<string, number>())

export function getEventVersion(id: string | undefined) {
  return id ? (eventVersions.get(id) ?? 0) : 0
}

export function useRoomEvents(
  room: Ref<Room | undefined>,
  opts?: { isBusy?: Ref<boolean>; filter?: FilterMatrixEventPredicate | FilterMatrixEventPredicate[] },
) {
  const { client } = useMatrixClient()
  const settings = useSettings()

  const events = shallowRef<MatrixEvent[]>([])

  const roomId = computed(() => room.value?.roomId)

  const types = computed(() => getTimelineTypes(settings.value.messaging.visibleEventTypes))
  const timelineSet = computed(() => room.value && getTimelineSet(room.value, types.value))
  const timelineKey = computed(() => roomId.value && `${roomId.value}|${types.value.join(',')}`)

  const isFullyLoaded = computed(() => !!timelineKey.value && roomEventsFullyLoadedSet.has(timelineKey.value))

  const readEvents = (set = timelineSet.value) => {
    const liveEvents = set?.getLiveTimeline().getEvents() ?? []
    return opts?.filter ? filterMatrixEvents(liveEvents, opts.filter) : [...liveEvents]
  }

  function sync() {
    events.value = readEvents()
  }

  let latestKey: string | undefined
  const mutex = new Mutex()
  const {
    isPending: isScrolling,
    mutate: scrollEvents,
    mutateAsync: scrollEventsAsync,
  } = useMutation({
    mutationFn: async (dir: Direction) => {
      const set = timelineSet.value
      const key = timelineKey.value
      if (!set || !key) return

      if (mutex.isLocked && latestKey === key) {
        await mutex.acquire()
        mutex.release()
        return
      }

      latestKey = key
      await mutex.acquire()
      try {
        if (dir === Direction.Backward) {
          try {
            const canLoadMore = await scrollBack(set, key)
            if (!canLoadMore) roomEventsFullyLoadedSet.add(key)
          } finally {
            roomEventsBackfilledSet.add(key)
          }
        }

        if (key === timelineKey.value) sync()
      } finally {
        mutex.release()
      }
    },
    mutationKey: $mk.scrollEvents(() => room.value?.roomId),
  })

  watch(
    timelineKey,
    key => {
      if (!key) return

      sync()
      if (!roomEventsBackfilledSet.has(key)) void scrollEventsAsync(Direction.Backward)
    },
    { immediate: true },
  )

  let missedSync = false
  const shouldSuppressSync = () => isScrolling.value || (opts?.isBusy?.value ?? false)

  watch(shouldSuppressSync, suppressed => {
    if (suppressed || !missedSync) return

    missedSync = false
    sync()
  })

  const hookSync = () => {
    if (!shouldSuppressSync()) {
      sync()
    } else missedSync = true
  }

  useRoomHooks(roomId, {
    onLocalEchoUpdated: hookSync,
    onRedaction: hookSync,
    onTimeline: hookSync,
    onTimelineRefresh: hookSync,
    onTimelineReset: hookSync,
  })

  const { onDecrypted } = useMatrixHooks()
  onDecrypted(event => {
    if (roomId.value !== event.getRoomId()) return

    const id = event.getId()
    if (!id) return

    eventVersions.set(id, (eventVersions.get(id) ?? 0) + 1)
  })

  async function scrollBack(set: EventTimelineSet, key: string) {
    if (roomEventsFullyLoadedSet.has(key)) return false
    if (isTestMode() && !client.value.getRoom(set.room?.roomId)) return false

    const tl = set.getLiveTimeline()

    const prevRenderable = readEvents(set).length
    const known = new Set(tl.getEvents().map(e => e.getId()))

    let canLoadMore = true
    let limit = BATCH_SIZE
    for (let attempt = 0; attempt < 7; attempt++) {
      canLoadMore = await client.value.paginateEventTimeline(tl, { backwards: true, limit })

      if (!canLoadMore || readEvents(set).length !== prevRenderable) break

      limit += 10
    }

    const added = tl.getEvents().filter(e => !known.has(e.getId()))
    await Promise.all(added.map(e => client.value.decryptEventIfNeeded(e)))

    return canLoadMore
  }

  return {
    events,
    getEventVersion,
    isFullyLoaded,
    scrollEvents,
    scrollEventsAsync,
  }
}
