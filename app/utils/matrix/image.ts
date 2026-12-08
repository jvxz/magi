import type { MatrixClient, MatrixEvent, Room } from 'matrix-js-sdk'
import type { StickerEventContent } from 'matrix-js-sdk/lib/types'

import { EventType } from 'matrix-js-sdk'

export interface ImagePack extends ImagePackMeta {
  id: string
  roomId: string
  stateKey: string
  creator: string | undefined
  createdAt: number
  images: Record<string, PackImage>
}

export function getAllRoomImagePacks(client: MatrixClient) {
  const rooms = client.getRooms()
  const formattedPacks = new Map<string, ImagePack>()
  for (const room of rooms) {
    const events = getRoomImagePacks(room)

    for (const event of events) {
      const formatted = formatImagePack(event)
      if (!formatted) continue

      formattedPacks.set(formatted.id, formatted)
    }
  }
  return formattedPacks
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

  const { images, pack } = event.getContent<ImagePackContent>()
  if (images === undefined && pack === undefined) return undefined

  const roomId = event.getRoomId()
  const stateKey = event.getStateKey() ?? ''
  const id = roomId ? getImagePackId(roomId, stateKey) : 'user'

  return {
    ...pack,
    createdAt: event.getTs(),
    creator: event.getSender(),
    id,
    images: images ?? {},
    roomId: event.getRoomId()!,
    stateKey,
  }
}

// empty usage means the pack is both kinds
export function isPackUsableAs(pack: ImagePack, usage: ImagePackUsage) {
  return !pack.usage?.length || pack.usage.includes(usage)
}

export function isPackGlobal(client: MatrixClient, pack: ImagePack) {
  const res = getUserRoomImagePacks(client)
  if (!res) return false

  const entry = res.rooms?.[pack.roomId]
  if (!entry) return false

  return !!entry[pack.stateKey]
}

export function resolveImagePackName(pack: ImagePack) {
  return pack.display_name ?? pack.stateKey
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
