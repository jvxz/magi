import type { MatrixEvent } from 'matrix-js-sdk'

import { EventType } from 'matrix-js-sdk'

interface GroupedEvent {
  events: MatrixEvent[]
  grouped: boolean[]
  dateDiffed: boolean[]
}

interface Opts {
  events: Ref<MatrixEvent[]>
  eventsPaginated: Ref<MatrixEvent[]>
}

const CONTINUABLE_TYPES: string[] = [EventType.RoomMessage, EventType.Sticker]

export function useEventGrouping(opts: Opts) {
  const timezone = getCurrentTimezone()
  const { events: rawEvents, eventsPaginated } = opts
  const settings = useSettings()

  const groupedAll = computed<GroupedEvent>(() => {
    let prevEvent: MatrixEvent | undefined
    let currentGroupTsCutoff = -1
    let nextDayMs = -Infinity

    const events: MatrixEvent[] = []
    const grouped: GroupedEvent['grouped'] = []
    const dateDiffed: GroupedEvent['dateDiffed'] = []

    const GROUP_WINDOW_MS = 15 * 60 * 1000

    for (let i = 0; i < rawEvents.value.length; i++) {
      const event = rawEvents.value[i]!

      if (!isEventShown(event, settings.value.messaging.visibleEventTypes)) {
        grouped.push(false)
        dateDiffed.push(false)
        events.push(event)
        continue
      }

      const type = event.getType()
      const prevType = prevEvent?.getType()

      const sameEventType =
        prevType === type || (CONTINUABLE_TYPES.includes(prevType!) && CONTINUABLE_TYPES.includes(type))
      const sameSender = prevEvent && event.getSender() === prevEvent.getSender()
      const isReply = checkReplyEvent(event)
      const isMessage = MATRIX__REACTABLE_EVENT_TYPES.includes(type as EventType)
      const withinWindow = currentGroupTsCutoff !== -1 && event.getTs() < currentGroupTsCutoff
      const shouldGroup = !!(sameSender && isMessage && sameEventType && withinWindow && !isReply)

      if (!shouldGroup) currentGroupTsCutoff = event.getTs() + GROUP_WINDOW_MS

      grouped.push(shouldGroup)
      events.push(event)

      const isDateDiffed = isEventRenderable(event) && event.getTs() >= nextDayMs
      if (isDateDiffed) {
        nextDayMs = Temporal.Instant.fromEpochMilliseconds(event.getTs())
          .toZonedDateTimeISO(timezone)
          .toPlainDate()
          .add({ days: 1 })
          .toZonedDateTime(timezone).epochMilliseconds
      }

      dateDiffed.push(isDateDiffed)

      prevEvent = event
    }

    return { dateDiffed, events, grouped }
  })

  const groupedEvents = computed<GroupedEvent>(() => {
    const all = groupedAll.value
    const firstId = eventsPaginated.value[0]?.getId()
    const start = firstId === undefined ? -1 : all.events.findIndex(e => e.getId() === firstId)
    if (start === -1) return { dateDiffed: [], events: [], grouped: [] }

    const end = start + eventsPaginated.value.length
    return {
      dateDiffed: all.dateDiffed.slice(start, end),
      events: all.events.slice(start, end),
      grouped: all.grouped.slice(start, end),
    }
  })

  return groupedEvents
}
