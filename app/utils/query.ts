import { experimental_createQueryPersister } from '@tanstack/query-persist-client-core'
import { toRef } from '@vueuse/core'

const defineKey = <const T extends readonly unknown[]>(...parts: T): T => parts

/**
 * query key factory
 */
export const $qk = {
  authMetadata: () => defineKey('authMetadata'),
  cryptoDevices: (myUserId: MaybeRefOrGetter<string | undefined>) => defineKey('cryptoDevices', toRef(myUserId)),
  homeserverConfig: (homeserverUrl: MaybeRefOrGetter<string | undefined>) =>
    defineKey('homeserverConfig', toRef(homeserverUrl)),
  homeserverLoginFlows: (homeserverUrl: MaybeRefOrGetter<string | undefined>) =>
    defineKey('homeserverLoginFlows', toRef(homeserverUrl)),
  homeserverRegistrationFlows: (homeserverUrl: MaybeRefOrGetter<string | undefined>) =>
    defineKey('homeserverRegistrationFlows', toRef(homeserverUrl)),
  homeserverSSOUrl: (homeserverUrl: MaybeRefOrGetter<string | undefined>) =>
    defineKey('homeserverSSOUrl', toRef(homeserverUrl)),
  mutualRooms: (userId: MaybeRefOrGetter<string | undefined>) => defineKey('mutualRooms', toRef(userId)),
  publicRooms: (server: MaybeRefOrGetter<string>, query: MaybeRefOrGetter<string | undefined>) =>
    defineKey('publicRooms', toRef(server), toRef(query)),
  roomDirectoryVisibility: (roomId: MaybeRefOrGetter<string | undefined>) =>
    defineKey('roomDirectoryVisibility', toRef(roomId)),
  roomLocalAliases: (roomId: MaybeRefOrGetter<string | undefined>) => defineKey('roomLocalAliases', toRef(roomId)),
  roomReplyEvent: (replyEventId: MaybeRefOrGetter<string | undefined>, roomId: MaybeRefOrGetter<string>) =>
    defineKey('roomReplyEvent', toRef(replyEventId), toRef(roomId)),
  roomSummary: (roomId: MaybeRefOrGetter<string | undefined>, via: MaybeRefOrGetter<string[] | undefined>) =>
    defineKey('roomSummary', toRef(roomId), toRef(via)),
  sessionDevices: (myUserId: MaybeRefOrGetter<string | undefined>) => defineKey('sessionDevices', toRef(myUserId)),
  spaceSubspaces: (spaceId: MaybeRefOrGetter<string>) => defineKey('spaceSubspaces', toRef(spaceId)),
} as const

export type $QKKey = keyof typeof $qk

/**
 * mutation key factory
 */
export const $mk = {
  clientLogin: () => defineKey('clientLogin'),
  clientLogout: () => defineKey('clientLogout'),
  createRoom: () => defineKey('createRoom'),
  deleteDevice: () => defineKey('deleteDevice'),
  editAccountData: () => defineKey('editAccountData'),
  editRoomImagePack: (roomId: MaybeRefOrGetter<string | undefined>) => defineKey('editRoomImagePack', toRef(roomId)),
  invite: (roomId: MaybeRefOrGetter<string | undefined>) => defineKey('invite', toRef(roomId)),
  joinRoom: (roomId: MaybeRefOrGetter<string | undefined>) => defineKey('joinRoom', toRef(roomId)),
  leaveRoom: (roomId: MaybeRefOrGetter<string | undefined>) => defineKey('leaveRoom', toRef(roomId)),
  login: () => defineKey('login'),
  message: (roomId: MaybeRefOrGetter<string | undefined>) => defineKey('message', toRef(roomId)),
  react: (roomId: MaybeRefOrGetter<string | undefined>) => defineKey('react', toRef(roomId)),
  redact: (roomId: MaybeRefOrGetter<string | undefined>, eventId: MaybeRefOrGetter<string | undefined>) =>
    defineKey('redact', toRef(roomId), toRef(eventId)),
  register: () => defineKey('register'),
  renameDevice: () => defineKey('renameDevice'),
  scrollEvents: (roomId: MaybeRefOrGetter<string | undefined>) => defineKey('scrollEvents', toRef(roomId)),
  setRoomSettings: (roomId: MaybeRefOrGetter<string | undefined>) => defineKey('setRoomSettings', toRef(roomId)),
  sticker: (roomId: MaybeRefOrGetter<string | undefined>) => defineKey('sticker', toRef(roomId)),
  uploadContent: () => defineKey('uploadContent'),
} as const

export type $MKKey = keyof typeof $mk

export const lsPersister = experimental_createQueryPersister({
  maxAge: 1000 * 60 * 60 * 24,
  prefix: 'magi',
  storage: import.meta.client ? localStorage : null,
})
