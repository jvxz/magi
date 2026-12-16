import type { RoomState, StateEvents } from 'matrix-js-sdk'

import { EventType } from 'matrix-js-sdk'

export function useRoomMemberPermissions(
  roomOrId: MaybeRefOrGetter<MaybeRoomOrId | undefined>,
  userOrId: MaybeRefOrGetter<MaybeUserOrId | undefined>,
) {
  const userId = useResolveUserId(userOrId)
  const roomState = useRoomState(roomOrId)
  const roomCreators = useRoomCreators(roomOrId)

  const powerLevelOf = (s: RoomState, id: string) => s.getMember(id)?.powerLevel ?? 0

  const canSendStateEvent = (event: keyof StateEvents) => {
    if (!!userId.value && roomCreators.value.has(userId.value)) return true
    return !!roomState.value && !!userId.value && roomState.value.maySendStateEvent(event, userId.value)
  }

  const check = (fn: (state: RoomState, userId: string) => boolean) =>
    computed(() => {
      if (!!userId.value && roomCreators.value.has(userId.value)) return true
      return !!roomState.value && !!userId.value && fn(roomState.value, userId.value)
    })

  // computed function factory to judge powerlevel against another member
  const checkAgainst = (canAct: ComputedRef<boolean>) => (targetOrId: MaybeRefOrGetter<MaybeUserOrId | undefined>) => {
    const targetId = useResolveUserId(targetOrId)
    return computed(() => {
      const id = userId.value
      const target = targetId.value
      if (!roomState.value || !id || !target || id === target) return false
      return canAct.value && powerLevelOf(roomState.value, target) < powerLevelOf(roomState.value, id)
    })
  }

  // membership
  const canKick = check((s, userId) => s.hasSufficientPowerLevelFor('kick', powerLevelOf(s, userId)))
  const canBan = check((s, userId) => s.hasSufficientPowerLevelFor('ban', powerLevelOf(s, userId)))
  const canBanUser = checkAgainst(canBan)
  const canKickUser = checkAgainst(canKick)

  // messages
  const canSendMessages = check((s, userId) => s.maySendMessage(userId))
  const canRedactMessages = check((s, userId) => s.hasSufficientPowerLevelFor('redact', powerLevelOf(s, userId)))
  const canRedactOwnMessages = check((s, userId) => s.maySendEvent(EventType.RoomRedaction, userId))

  // room state/settings
  const canEditRoomName = check((s, userId) => s.maySendStateEvent(EventType.RoomName, userId))
  const canEditRoomTopic = check((s, userId) => s.maySendStateEvent(EventType.RoomTopic, userId))
  const canEditRoomAvatar = check((s, userId) => s.maySendStateEvent(EventType.RoomAvatar, userId))
  const canEditJoinRules = check((s, userId) => s.maySendStateEvent(EventType.RoomJoinRules, userId))
  const canEditHistoryVisibility = check((s, userId) => s.maySendStateEvent(EventType.RoomHistoryVisibility, userId))
  const canEditCanonicalAlias = check((s, userId) => s.maySendStateEvent(EventType.RoomCanonicalAlias, userId))
  const canEditDirectoryVisibility = canEditCanonicalAlias
  const canEditPowerLevels = check((s, userId) => s.maySendStateEvent(EventType.RoomPowerLevels, userId))
  const canEditImagePacks = check((s, userId) => s.maySendStateEvent(CustomEventType.PoniesRoomEmotes, userId))

  return {
    canBan,
    canBanUser,
    canEditCanonicalAlias,
    canEditDirectoryVisibility,
    canEditHistoryVisibility,
    canEditImagePacks,
    canEditJoinRules,
    canEditPowerLevels,
    canEditRoomAvatar,
    canEditRoomName,
    canEditRoomTopic,
    canKick,
    canKickUser,
    canRedactMessages,
    canRedactOwnMessages,
    canSendMessages,
    canSendStateEvent,
  }
}
