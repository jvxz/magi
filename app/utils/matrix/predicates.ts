import type { Room } from 'matrix-js-sdk'

import { KnownMembership, MatrixError } from 'matrix-js-sdk'

export const isSpace = (room: Room) => room.isSpaceRoom()
export const isDirect = (room: Room, a: RoomAxes) => !isSpace(room) && a.directRoomIds.has(room.roomId)
export const isGroup = (room: Room, a: RoomAxes) => !isSpace(room) && !a.directRoomIds.has(room.roomId)
export const isOrphan = (room: Room, a: RoomAxes) => !a.inSpaceRoomIds.has(room.roomId)
export const isInvite = (room: Room) => room.getMyMembership() === KnownMembership.Invite
export const isEncrypted = (room: Room) => room.hasEncryptionStateEvent()
export const isUserId = (input: unknown): input is string => isString(input) && REGEX__USER_ID.test(input)
export const isRoomId = (input: unknown): input is string => isString(input) && REGEX__ROOM_ID.test(input)
export const isRoomAlias = (input: string): boolean => REGEX__MATRIX_ROOM_ALIAS.test(input)
export const isJoined = (room: Room) => room.getMyMembership() === KnownMembership.Join
export const isMatrixError = (value: unknown): value is MatrixError => value instanceof MatrixError
export const isMxcUrl = (input: string) => parseURL(input).protocol === 'mxc:'
export const isResolvedMxcUrl = (input: string, baseUrl: string) => {
  const url = parseURL(input)
  const base = parseURL(baseUrl)
  return url.protocol === base.protocol && url.host === base.host && REGEX__MATRIX_MEDIA_PATH.test(url.pathname)
}
