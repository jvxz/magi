import type { DistributiveOmit } from 'es-toolkit/types'
import type { MatrixClient, MatrixEvent, Room } from 'matrix-js-sdk'
import type { StickerEventContent } from 'matrix-js-sdk/lib/types'

import { EventType } from 'matrix-js-sdk'

export interface ImagePackBase extends ImagePackMeta {
  id: string
  stateKey: string
  creator: string | undefined
  createdAt: number
  images: Record<string, PackImage>
}
export interface RoomImagePack extends ImagePackBase {
  type: 'room'
  roomId: string
}
export interface UserImagePack extends ImagePackBase {
  type: 'user'
}
export type ImagePack = RoomImagePack | UserImagePack
type ToEditable<T extends RoomImagePack | UserImagePack> = Prettify<
  DistributiveOmit<T, 'images'> & {
    present: boolean
    images: Record<string, EditablePackImage>
  }
>
export type EditableImagePack = ToEditable<ImagePack>
export type EditableRoomImagePack = ToEditable<RoomImagePack>
export type EditableUserImagePack = ToEditable<UserImagePack>

export interface EditablePackImage extends PackImage {
  name: string
  present: boolean
  // presence indicates that the image needs to be uploaded first
  file?: File
}

export function getUserImagePack(client: MatrixClient) {
  const pack = client.getAccountData(AccountDataEvent.PoniesUserEmotes)
  return pack ? formatImagePack(pack) : undefined
}

export function getAllRoomImagePacks(client: MatrixClient) {
  const rooms = client.getRooms()
  const formattedPacks = new Map<string, RoomImagePack>()
  for (const room of rooms) {
    const events = getRoomImagePacks(room)

    for (const event of events) {
      const formatted = formatImagePack(event)
      if (formatted?.type !== 'room') continue

      formattedPacks.set(formatted.id, formatted)
    }
  }
  return formattedPacks
}

export function getAllImagePacks(client: MatrixClient) {
  const roomPacks = getAllRoomImagePacks(client)
  const userPack = getUserImagePack(client)
  if (!userPack) return roomPacks

  return new Map<string, ImagePack>([...roomPacks, [userPack.id, userPack]])
}

export function getRoomImagePacks(room: Room) {
  return getStateEvents(room, CustomEventType.PoniesRoomEmotes as any)
}

export function getRoomImagePack(room: Room, packStateKey: string) {
  const event = getRoomImagePacks(room)
  return event.find(e => e.getStateKey() === packStateKey)
}

export function getImagePackId(roomId: string, stateKey: string) {
  return `${roomId}/${stateKey}`
}

export function formatImagePack(event: MatrixEvent | undefined): ImagePack | undefined {
  if (
    !event ||
    !([CustomEventType.PoniesRoomEmotes, AccountDataEvent.PoniesUserEmotes] as any[]).includes(event.getType())
  )
    return

  const { images, pack } = event.getContent<RoomEmotesEventContent>()
  if (images === undefined && pack === undefined) return undefined

  const roomId = event.getRoomId()
  const stateKey = event.getStateKey() ?? ''

  const base = {
    ...pack,
    createdAt: event.getTs(),
    creator: event.getSender(),
    images: images ?? {},
    stateKey,
  }

  return roomId
    ? { ...base, id: getImagePackId(roomId, stateKey), roomId, type: 'room' }
    : { ...base, id: 'user', type: 'user' }
}

export function toImagePackContent(p: ImagePack): RoomEmotesEventContent {
  return {
    images: p.images,
    pack: pick(p, ['display_name', 'avatar_url', 'usage', 'attribution']),
  }
}

export function toEditableImagePack(pack: UserImagePack): EditableUserImagePack
export function toEditableImagePack(pack: RoomImagePack): EditableRoomImagePack
export function toEditableImagePack(pack: ImagePack): EditableImagePack
export function toEditableImagePack(pack: ImagePack) {
  return {
    ...pack,
    images: mapValues(pack.images, (i, name) => ({
      ...i,
      name,
      present: true,
    })),
    present: true,
  }
}

// empty usage means the pack is both kinds
export function isPackUsableAs(pack: ImagePack, usage: ImagePackUsage) {
  return !pack.usage?.length || pack.usage.includes(usage)
}

export function isPackGlobal(client: MatrixClient, pack: RoomImagePack) {
  const res = getUserRoomImagePacks(client)
  if (!res) return false

  const entry = res.rooms?.[pack.roomId]
  if (!entry) return false

  return !!entry[pack.stateKey]
}

export function resolveImagePackName(pack: ImagePack) {
  return pack.display_name ?? pack.stateKey
}

export function resolveImagePackLength(pack: ImagePack) {
  return Object.keys(pack.images).length
}

export function resolveImagePackAvatar(pack: ImagePack) {
  const firstImageKey = objectKeys(pack.images)[0]
  const firstImage = firstImageKey ? pack.images[firstImageKey] : undefined
  return pack.avatar_url ?? firstImage?.url
}

export function getStickerName(event: MatrixEvent) {
  assert(event.getType() === EventType.Sticker, 'event type was not sticker when getting sticker name')
  return event.getContent<StickerEventContent>().body
}

export function getPackScopeRoomIds(client: MatrixClient, roomOrId: MaybeRoomOrId) {
  return [resolveRoomId(roomOrId), ...getRoomAncestorSpaceIds(client, roomOrId)]
}

export function sanitizePackImageName(name: string) {
  const withoutExtension = name.replace(REGEX__FILE_EXTENSION, '')
  const sanitized = deburr(withoutExtension).replace(/[^\w-]+/g, '_')
  return trim(sanitized, '_').slice(0, 100) || 'image'
}
