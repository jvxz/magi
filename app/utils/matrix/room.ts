import type { HierarchyRoom, MatrixClient, MatrixEvent, RoomMember } from 'matrix-js-sdk'
import type { IHierarchyRoom } from 'matrix-js-sdk/lib/@types/spaces'
import type {
  RoomCanonicalAliasEventContent,
  RoomCreateEventContent,
  RoomPowerLevelsEventContent,
} from 'matrix-js-sdk/lib/types'

import { Direction, JoinRule } from 'matrix-js-sdk'
import { EventTimeline, EventType, KnownMembership, Room } from 'matrix-js-sdk'

import type { MaybeRoomOrId, MaybeUserOrId } from './types'

import { mxcToHttps } from './general'
import { resolveUserId } from './user'

interface MDirect extends MatrixEvent {
  event: {
    type: 'm.direct'
    content: Record<string, string[]>
  }
}

export interface GetAvatarUrlOpts {
  client: MatrixClient
  room: Room
  useAuthentication?: boolean
  size?: 32 | 96
  mxc?: boolean
}
export interface RoomsWithBatchToken {
  nextBatchToken?: string
  rooms: IHierarchyRoom[]
}

export async function joinRoom(client: MatrixClient, roomId: string, via?: string[], inviteSignUrl?: string) {
  return client.joinRoom(roomId, { inviteSignUrl, viaServers: via && via.length ? via : undefined })
}

const mockRoomModule = shallowRef<typeof import('~/utils/test/mock-room')>()
if (isTestMode()) void import('~/utils/test/mock-room').then(m => (mockRoomModule.value = m))

const mockRooms = new Map<string, Room>()

function getRoomOrMock(client: MatrixClient, roomId: Room['roomId']) {
  const room = client.getRoom(roomId)
  if (room || !mockRoomModule.value) return room

  let mock = mockRooms.get(roomId)
  if (!mock) {
    mock = mockRoomModule.value.createMockRoom(client, { id: roomId, seedMessages: Number(roomId) || 500 }).room
    mockRooms.set(roomId, mock)
  }
  return mock
}

export function getRoom(client: MatrixClient, roomId: Room['roomId'], allowedIds?: MaybeReadonlySet<Room['roomId']>) {
  if (!allowedIds) return getRoomOrMock(client, roomId)

  if (allowedIds.has(roomId)) return getRoomOrMock(client, roomId)

  return undefined
}

export function getRoomByAlias(client: MatrixClient, alias: string) {
  return client.getRooms().find(room => room.getCanonicalAlias() === alias || room.getAltAliases().includes(alias))
}

export function getDirectRooms(client: MatrixClient) {
  const directsEvent = client.getAccountData(EventType.Direct) as MDirect | undefined
  const directs = directsEvent?.getContent<MDirect['event']['content']>()
  if (!directs) return []

  const structuredDirects: { userId: string; roomId: string }[] = []
  for (const [userId, roomIds] of objectEntries(directs)) {
    roomIds.forEach(roomId => structuredDirects.push({ roomId, userId }))
  }

  return structuredDirects
}

export function getStateEvent(room: Room | undefined, eventType: EventType, stateKey = ''): MatrixEvent | undefined {
  if (!room) return
  return room.getLiveTimeline().getState(EventTimeline.FORWARDS)?.getStateEvents(eventType, stateKey) ?? undefined
}

export function getStateEvents<T extends EventType>(room: Room, eventType: T): MatrixEvent[] {
  return room.getLiveTimeline().getState(EventTimeline.FORWARDS)?.getStateEvents(eventType) ?? []
}

export function getRoomAvatarUrl({
  client,
  mxc = false,
  room,
  size = 32,
  useAuthentication = false,
}: GetAvatarUrlOpts): string | undefined {
  const mxcUrl = room.getMxcAvatarUrl()
  return mxcUrl
    ? mxc
      ? mxcUrl
      : (mxcToHttps(mxcUrl, {
          allowDirectLinks: false,
          allowRedirects: true,
          baseUrl: client.getHomeserverUrl(),
          height: size,
          resizeMethod: 'crop',
          useAuthentication,
          width: size,
        }) ?? undefined)
    : undefined
}

export function getDirectRoomAvatarUrl({
  client,
  mxc = false,
  room,
  size = 32,
  useAuthentication = false,
}: GetAvatarUrlOpts): string | undefined {
  const mxcUrl = room.getAvatarFallbackMember()?.getMxcAvatarUrl()

  if (!mxcUrl) return getRoomAvatarUrl({ client, mxc, room, size, useAuthentication })

  return mxc
    ? mxcUrl
    : mxcToHttps(mxcUrl, {
        allowDirectLinks: false,
        allowRedirects: true,
        baseUrl: client.getHomeserverUrl(),
        height: size,
        resizeMethod: 'crop',
        useAuthentication,
        width: size,
      })
}

export function getPublishedRoomAliases(room: Room | undefined) {
  return getStateEvent(room, EventType.RoomCanonicalAlias)?.getContent<RoomCanonicalAliasEventContent>()
}

export async function getLocalRoomAliases(client: MatrixClient, room: MaybeRoomOrId | undefined): Promise<string[]> {
  if (!room) return []
  return (await client.getLocalAliases(resolveRoomId(room))).aliases
}

export function flattenRoomAliases(aliases: RoomCanonicalAliasEventContent | undefined): string[] {
  if (!aliases) return []
  return uniq([...(aliases.alt_aliases ?? []), ...(aliases.alias ? [aliases.alias] : [])])
}

export function getCurrentRoomState(room: Room) {
  const timeline = room.getLiveTimeline()
  return timeline.getState(Direction.Forward)
}

export async function getSpaceRooms(
  client: MatrixClient,
  space: Room,
  nextBatchToken?: string,
): Promise<RoomsWithBatchToken> {
  if (!space.isSpaceRoom()) {
    return {
      nextBatchToken: undefined,
      rooms: [],
    }
  }

  const spaceState = space.getLiveTimeline().getState(EventTimeline.FORWARDS)
  if (!spaceState) {
    console.warn('No room state found when getting space children')
    return {
      nextBatchToken: undefined,
      rooms: [],
    }
  }

  if (!nextBatchToken) {
    const res = await client.getRoomHierarchy(space.roomId, 50)

    return {
      nextBatchToken: res.next_batch,
      rooms: res.rooms,
    }
  }

  const res = await client.getRoomHierarchy(space.roomId, 50, undefined, false, nextBatchToken)

  return {
    nextBatchToken: res.next_batch,
    rooms: res.rooms,
  }
}

export function getRoomSettings(room: Room) {
  // a room's live timeline always has state
  const currentState = getCurrentRoomState(room)!

  const settings = {}
  for (const key of MATRIX__CONFIGURABLE_ROOM_SETTINGS) {
    Object.assign(settings, { [key]: currentState.getStateEvents(key, '')?.getContent() ?? {} })
  }

  return settings as StateRoomSettings
}

export function getRoomPowerLevels(room: Room) {
  return getStateEvent(room, EventType.RoomPowerLevels)?.getContent<RoomPowerLevelsEventContent>()
}

export function getJoinedRooms(client: MatrixClient, space: Room | undefined) {
  const events = space?.getLiveTimeline().getState(EventTimeline.FORWARDS)?.getStateEvents(EventType.SpaceChild)
  if (!events) return []

  const joined: Room[] = []
  for (const event of events) {
    const roomData = client.getRoom(event.getStateKey())
    if (!roomData || roomData.getMyMembership() !== KnownMembership.Join) continue

    joined.push(roomData)
  }

  return joined
}

export function getMember(client: MatrixClient, userId: string | undefined, roomId: string | undefined) {
  if (!roomId || !userId) return

  const room = client.getRoom(roomId)
  if (!room) return

  const member = room.getMember(userId)
  if (!member) return

  const displayName = getRoomMemberDisplayName(room, userId)
  if (!displayName) return

  const avatarUrl = mxcToHttps(member.getMxcAvatarUrl() ?? undefined, {
    allowRedirects: true,
    baseUrl: client.getHomeserverUrl(),
    height: 400,
    resizeMethod: 'scale',
    useAuthentication: true,
    width: 400,
  })

  return {
    ...member,
    avatarUrl,
    displayName,
  }
}

export function getRoomMemberDisplayName(room: Room, userId: string | undefined) {
  if (!userId) return undefined

  const member = room.getMember(userId)

  const name = member?.name

  return name === userId ? undefined : name
}

export async function getRoomEventById(room: Room, client: MatrixClient, eventId: string) {
  const cachedEvent = room.findEventById(eventId)
  if (cachedEvent) return cachedEvent

  const eventData = await client.fetchRoomEvent(room.roomId, eventId)
  const mapper = client.getEventMapper()

  const mapped = mapper(eventData)

  return mapped
}

export function getInviter(room: Room | undefined, myUserId: string | undefined) {
  if (!room || !myUserId) return

  const me = room.getMember(myUserId)
  const memberEvent = me?.events.member
  return memberEvent?.getContent().membership === KnownMembership.Invite ? memberEvent.getSender() : undefined
}

export function getPowerLevelName(powerLevel: number | undefined, ownerIsAdmin = false): PowerLevelName {
  if (isNil(powerLevel)) return 'unknown'

  if (powerLevel < 50) return 'member'

  if (powerLevel < 100) return 'moderator'

  if (powerLevel !== Infinity) return 'admin'

  return ownerIsAdmin ? 'admin' : 'owner'
}

export async function getMutualRooms(client: MatrixClient, otherUser: MaybeUserOrId | undefined, throwOnError = false) {
  try {
    if (!otherUser) return

    const otherUserId = resolveUserId(otherUser)
    return client._unstable_getSharedRooms(otherUserId)
  } catch {
    if (throwOnError) throw new $Error({ message: 'Failed to get mutual rooms', title: 'Unexpected error' })
  }
}

// https://github.com/cinnyapp/cinny/blob/098684973ebb28592158efa43e79741ab27afab9/src/app/utils/room.ts#L96-L100
export function isSpaceChild(event: MatrixEvent) {
  return event.getType() === EventType.SpaceChild && Array.isArray(event.getContent().via)
}

export function isDirectRoom(client: MatrixClient, room: Room) {
  return getDirectRooms(client).some(direct => direct.roomId === room.roomId)
}

export function getRoomParentMap(client: MatrixClient) {
  const parentMap = new Map<string, Set<string>>()

  for (const space of client.getRooms()) {
    if (!space.isSpaceRoom() || !isJoined(space)) continue

    for (const e of getStateEvents(space, EventType.SpaceChild)) {
      const childId = e.getStateKey()
      if (!isSpaceChild(e) || !childId) continue

      if (!parentMap.has(childId)) parentMap.set(childId, new Set())
      parentMap.get(childId)!.add(space.roomId)
    }
  }

  return parentMap
}

export function getRoomAncestorSpaceIds(client: MatrixClient, roomOrId: MaybeRoomOrId) {
  const roomId = resolveRoomId(roomOrId)
  const parentMap = getRoomParentMap(client)
  const visited = new Set<string>()
  const queue = [roomId]

  for (const id of queue) {
    for (const parentId of parentMap.get(id) ?? []) {
      if (visited.has(parentId)) continue
      visited.add(parentId)
      queue.push(parentId)
    }
  }

  return visited
}

export function getRoomParentSpaceIds(room: Room) {
  return getStateEvents(room, EventType.SpaceParent)
    .filter(e => Array.isArray(e.getContent().via))
    .map(e => e.getStateKey())
    .filter((id): id is string => !!id)
}

export function getRoomSpaces(client: MatrixClient, room: MaybeRoomOrId): Set<string> {
  return new Set(getRoomParentMap(client).get(resolveRoomId(room)))
}

export function getRoomTopic(room: Room | undefined) {
  if (!room) return

  const events = getStateEvents(room, EventType.RoomTopic)
  if (events[0]) return events[0].getContent<{ topic?: string }>().topic
}

export function getRoomCreationEvent(room: Room | undefined) {
  return getStateEvent(room, EventType.RoomCreate)
}

export function getRoomCreationTs(room: Room | undefined) {
  return getRoomCreationEvent(room)?.getTs()
}

export function getRoomCreators(room: Room | undefined) {
  const creators = new Set<string>()

  const event = getRoomCreationEvent(room)
  const content = event?.getContent<RoomCreateEventContent>()
  if (!content || !isRoomSupporting('creators', content.room_version ?? '1')) return creators

  if (event?.sender) creators.add(event.sender.userId)

  // https://github.com/cinnyapp/cinny/blob/eff1f48e3fc1f7b35219bb0e1aa508087915f149/src/app/hooks/useRoomCreators.ts#L19-L25
  if ('additional_creators' in content && Array.isArray(content.additional_creators)) {
    content.additional_creators.forEach(creator => {
      if (typeof creator === 'string') {
        creators.add(creator)
      }
    })
  }

  return creators
}

export function getRoomMembersTyping(room: Room) {
  const typingMembers = new Set<string>()
  for (const member of room.getMembers()) {
    if (member.typing) typingMembers.add(member.userId)
  }
  return typingMembers
}

/**
 * you will likely want to call this after calling `room.loadMembersIfNeeded()`
 */
export function getMostPowerfulRoomMember(room: Room, maxLevel?: number) {
  let mostPowerfulMember: { member: RoomMember; powerLevel: number } | undefined

  const members = room.getJoinedMembers()
  for (let i = 0; i < members.length; i++) {
    const member = members[i]!
    if (!mostPowerfulMember || member.powerLevel > mostPowerfulMember.powerLevel) {
      mostPowerfulMember = {
        member,
        powerLevel: member.powerLevel,
      }

      if (isDefined(maxLevel) && member.powerLevel >= maxLevel) return mostPowerfulMember
    }
  }

  return mostPowerfulMember
}

/**
 * you will likely want to call this after calling `room.loadMembersIfNeeded()`
 */
export function getPopularHomeservers(room: Room) {
  const homeserverPopMap = new Map<string, number>()

  const members = room.getJoinedMembers()
  for (let i = 0; i < members.length; i++) {
    const member = members[i]!
    const { homeserver } = parseUserId(member.userId)

    const pop = homeserverPopMap.get(homeserver)
    homeserverPopMap.set(homeserver, (pop ?? 0) + 1)
  }

  return homeserverPopMap
}

/**
 * you will likely want to call this after calling `room.loadMembersIfNeeded()`
 */
export function getViaServers(room: Room) {
  const via: string[] = []

  let mostPowerfulMemberHomeserver: string | undefined
  const { member: mostPowerfulMember } = getMostPowerfulRoomMember(room) ?? {}
  if (mostPowerfulMember) {
    const { homeserver } = parseUserId(mostPowerfulMember.userId)
    via.push(homeserver)
    mostPowerfulMemberHomeserver = homeserver
  }

  const homeserverPopMap = getPopularHomeservers(room)
  if (mostPowerfulMemberHomeserver && homeserverPopMap.get(mostPowerfulMemberHomeserver)) {
    homeserverPopMap.delete(mostPowerfulMemberHomeserver)
  }

  const sortedHomeservers = [...homeserverPopMap.entries()].toSorted((a, b) => b[1] - a[1])
  for (const [homeserver] of sortedHomeservers) {
    if (!via.includes(homeserver)) {
      via.push(homeserver)
      break
    }
  }

  return via
}

export function getInSpaceRoomIds(client: MatrixClient) {
  const ids = new Set<string>()
  for (const room of client.getRooms()) {
    if (!room.isSpaceRoom()) continue
    for (const e of getStateEvents(room, EventType.SpaceChild)) {
      if (isSpaceChild(e) && e.getStateKey()) ids.add(e.getStateKey()!)
    }
  }
  return ids
}

export function sortMembersByPowerlevel(members: RoomMember[]) {
  return members.toSorted((a, b) => {
    if (a.powerLevel === b.powerLevel) {
      const aName = resolveUserName(a)
      const bName = resolveUserName(b)

      return aName.localeCompare(bName)
    }

    return a.powerLevel > b.powerLevel ? -1 : 1
  })
}

export function resolveRoomId(maybeRoomOrId: MaybeRoomOrId | HierarchyRoom) {
  if (isString(maybeRoomOrId)) return maybeRoomOrId
  if (maybeRoomOrId instanceof Room) return maybeRoomOrId.roomId
  return maybeRoomOrId.room_id
}

export function resolveRoomName(room: Room | HierarchyRoom): string {
  if ('room_id' in room) return room.name ?? room.room_id
  else return room.name ?? room.roomId
}

export function resolveJoinRuleLabel(joinRule: JoinRule) {
  switch (joinRule) {
    case JoinRule.Public:
    case JoinRule.Private:
    case JoinRule.Restricted: {
      return joinRule
    }

    case JoinRule.Knock: {
      return 'knock-only'
    }
    case JoinRule.Invite: {
      return 'invite-only'
    }
  }
}

export function parseRoomId(roomId: string) {
  const match = roomId.match(REGEX__ROOM_ID)
  if (!match) return undefined

  return {
    localpart: match.groups?.localpart,
    serverName: match.groups?.server_name,
  }
}

// https://github.com/cinnyapp/cinny/blob/80fd8863c9a07e89d6a2037e3e196cd8f372a2b1/src/app/utils/room.ts#L67-L73
export const isDirectInvite = (room: Room | undefined, myUserId: string | undefined) => {
  if (!room || !myUserId) return false

  const me = room.getMember(myUserId)
  const memberEvent = me?.events?.member
  const content = memberEvent?.getContent()

  return content?.is_direct === true
}

// https://github.com/cinnyapp/cinny/blob/eff1f48e3fc1f7b35219bb0e1aa508087915f149/src/app/utils/matrix.ts#L359-L374
export type IsRoomSupportingOpts = 'knock' | 'restricted' | 'knockRestricted' | 'creators'
export function isRoomSupporting(type: IsRoomSupportingOpts, version: string | number) {
  switch (type) {
    case 'creators':
      return !['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11'].includes(String(version))
    case 'knock':
      return !['1', '2', '3', '4', '5', '6'].includes(String(version))
    case 'knockRestricted':
      return !['1', '2', '3', '4', '5', '6', '7', '8', '9'].includes(String(version))
    case 'restricted':
      return !['1', '2', '3', '4', '5', '6', '7'].includes(String(version))
  }
}

export function createAliasString(rawAlias: string, domain: string) {
  return `#${rawAlias}:${domain}`
}
