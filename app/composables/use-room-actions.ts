import type { InviteOpts, MatrixEvent, Room } from 'matrix-js-sdk'
import type { RoomMessageEventContent } from 'matrix-js-sdk/lib/types'
import type { LocationQueryValue } from 'vue-router'

import { EventStatus, EventType, KnownMembership, RelationType, RoomEvent } from 'matrix-js-sdk'

export function useRoomActions(
  roomOrId: MaybeRefOrGetter<MaybeRoomOrId | undefined>,
  eventOrId?: MaybeRefOrGetter<MaybeEventOrId | undefined>,
) {
  const room = useRoom(roomOrId)
  const roomId = useResolveRoomId(roomOrId)
  const eventId = useResolveEventId(eventOrId)
  const { client, saveClient } = useMatrixClient()
  const { notifyError } = useNotifications()
  const settings = useSettings()

  const react = useMutation({
    mutationFn: async (params: {
      event: MatrixEvent
      reaction?: string
      shortcode?: string
      redact:
        | false
        | {
            reactionEvent: MatrixEvent
          }
    }) => {
      if (!room.value) return

      const { event, reaction, redact, shortcode } = params

      const event_id = event.getId()
      if (!event_id) return

      if (redact) {
        const { reactionEvent } = redact
        let reactionEventId = reactionEvent.getId()

        if (reactionEvent.status === EventStatus.QUEUED || reactionEvent.status === EventStatus.NOT_SENT) {
          client.value.cancelPendingEvent(reactionEvent)
          return
        }

        if (reactionEvent.status === EventStatus.SENDING) {
          const awaited = await waitForEvent(room.value, reactionEvent)
          assert(awaited, 'failed to get reaction event after waiting for pending event to resolve')
          reactionEventId = awaited.getId()
        }

        assert(reactionEventId, 'reactionEventId was undefined when trying to redact reaction')

        await client.value.redactEvent(room.value!.roomId, reactionEventId)

        return
      }

      if (!reaction) return

      const isReacting = isUserReacting(room.value, event, client.value.getSafeUserId(), reaction)
      if (isReacting) return

      await client.value.sendEvent(room.value.roomId, EventType.Reaction, {
        'm.relates_to': {
          event_id,
          key: reaction,
          rel_type: RelationType.Annotation,
        },
        ...(shortcode && {
          'com.beeper.reaction.shortcode': `:${shortcode}:`,
          shortcode: `:${shortcode}:`,
        }),
      })
    },
    mutationKey: $mk.react(roomId),
    onError: (err, { reaction, redact }) => {
      const opts = { cause: err, why: resolveErrorReason(err) }
      notifyError(
        redact
          ? roomErrors.UNREACT_FAILED({ ...opts, reaction: redact.reactionEvent.getRelation()?.key })
          : roomErrors.REACT_FAILED({ ...opts, reaction }),
      )
    },
  })

  const message = useMutation({
    mutationFn: async (eventContent: RoomMessageEventContent) => {
      if (!room.value) return
      return await client.value.sendMessage(room.value.roomId, eventContent)
    },
    mutationKey: $mk.message(roomId),
  })

  const typing = useMutation({
    mutationFn: async (params: { isTyping: boolean }) => {
      if (!room.value || (params.isTyping && !settings.value.messaging.typingEvents)) return false

      try {
        await client.value.sendTyping(room.value.roomId, params.isTyping, GENERAL__TYPING_TIMEOUT_MS)
        return true
      } catch {
        return false
      }
    },
  })

  const join = useMutation({
    mutationFn: async (opts: { via?: string[] | LocationQueryValue[] } | void) => {
      if (!roomId.value) return
      const { via: viaServers = [] } = opts ?? {}

      const via = resolveViaArray(
        roomId.value,
        viaServers.map(v => v?.toString()),
      )

      const res = await joinRoom(client.value, roomId.value, via)
      res.updateMyMembership(KnownMembership.Join)
      await saveClient()

      return res
    },
    mutationKey: $mk.joinRoom(roomId),
    onError: err =>
      notifyError(
        roomErrors.JOIN_FAILED({
          cause: err,
          room: room.value ? resolveRoomName(room.value) : t('errors.room.fallback_name'),
          why: resolveErrorReason(err),
        }),
      ),
  })

  const leave = useMutation({
    mutationFn: async () => {
      const currentRoom = room.value
      if (!currentRoom?.roomId) return

      const res = await client.value.leave(currentRoom.roomId)
      currentRoom.updateMyMembership(KnownMembership.Leave)
      await client.value.forget(currentRoom.roomId)
      await saveClient()

      return res
    },
    mutationKey: $mk.leaveRoom(roomId),
    onError: err =>
      notifyError(
        roomErrors.LEAVE_FAILED({
          cause: err,
          room: room.value ? resolveRoomName(room.value) : t('errors.room.fallback_name'),
          why: resolveErrorReason(err),
        }),
      ),
  })

  const invite = useMutation({
    mutationFn: async ({ opts, userId }: { userId: string; opts?: InviteOpts }) => {
      if (!room.value?.roomId) return
      return client.value.invite(room.value.roomId, userId, opts)
    },
    mutationKey: $mk.invite(roomId),
  })

  const sticker = useMutation({
    mutationFn: async (sticker: Sticker) => {
      if (!roomId.value) return
      return await client.value.sendStickerMessage(roomId.value, sticker.url, sticker.info, sticker.name)
    },
    mutationKey: $mk.sticker(roomId),
  })

  const optimisticallyRedacted = useOptimisticRedactions()
  const redact = useMutation({
    mutationFn: async (opts?: { reason?: string }) => {
      const { reason } = opts ?? {}
      if (!room.value || !eventId.value) return

      return client.value.redactEvent(room.value.roomId, eventId.value, undefined, { reason })
    },
    mutationKey: $mk.redact(roomId, eventId),
    onError: err => {
      optimisticallyRedacted.remove(eventId.value!)
      notifyError(roomErrors.REDACT_FAILED({ cause: err, why: resolveErrorReason(err) }))
    },
    onMutate: () => optimisticallyRedacted.add(eventId.value!),
  })

  const editImagePack = useMutation({
    mutationFn: async (pack: RoomImagePack) => {
      if (!roomId.value) return
      return client.value.sendStateEvent(
        roomId.value,
        CustomEventType.PoniesRoomEmotes,
        toImagePackContent(pack),
        pack.stateKey,
      )
    },
    mutationKey: $mk.editRoomImagePack(roomId),
    onError: err => notifyError(imagePackErrors.EDIT_FAILED({ cause: err, why: resolveErrorReason(err) })),
  })

  return {
    editImagePack,
    invite,
    join,
    leave,
    message,
    react,
    redact,
    sticker,
    typing,
  }
}

function waitForEvent(room: Room, event: MatrixEvent) {
  if (!event.status) return Promise.resolve()

  return new Promise<MatrixEvent>((resolve, reject) => {
    const onUpdate = (updatedEvent: MatrixEvent) => {
      if (updatedEvent.getId() !== event.getId()) return

      if (updatedEvent.status === EventStatus.SENT || isNull(updatedEvent.status)) {
        room.off(RoomEvent.LocalEchoUpdated, onUpdate)
        resolve(updatedEvent)
      } else if (updatedEvent.status === EventStatus.NOT_SENT || updatedEvent.status === EventStatus.CANCELLED) {
        room.off(RoomEvent.LocalEchoUpdated, onUpdate)
        reject(roomErrors.EVENT_SEND_FAILED())
      }
    }

    room.on(RoomEvent.LocalEchoUpdated, onUpdate)
  })
}
