import type { EmptyObject } from 'es-toolkit/types'
import type { MatrixClient, RoomMember, User } from 'matrix-js-sdk'

import { MATRIX__AVATAR_IMAGE_SIZE_VALUES } from '~/constants/matrix'

import type { MxcToHttpsOptions } from './general'
import type { AvatarImageSize, MaybeUserOrId } from './types'

import { mxcToHttps } from './general'

// adapted from https://github.com/cinnyapp/cinny/blob/098684973ebb28592158efa43e79741ab27afab9/src/app/utils/matrix.ts#L26

export function getDisplayNameFallback(maybeUserOrId: MaybeUserOrId | undefined) {
  if (!maybeUserOrId) return t('common.unknown_user')

  const userId = resolveUserId(maybeUserOrId)

  const match = userId.match(REGEX__MXID)
  assert(match, `invalid user ID when getting display name fallback: ${userId}`)
  return match[2] || match[3]!
}

export type ResolveImageUrlOpts = Partial<
  { baseUrl?: string; animated?: boolean; size?: AvatarImageSize } & MxcToHttpsOptions
>
export function resolveImageUrl(imageUrl: string | undefined, opts: ResolveImageUrlOpts = {}) {
  if (!imageUrl) return undefined
  if (opts.baseUrl && isResolvedMxcUrl(imageUrl, opts.baseUrl)) return imageUrl
  if (!isMxcUrl(imageUrl)) return undefined

  const size = opts?.size ? MATRIX__AVATAR_IMAGE_SIZE_VALUES[opts.size] : MATRIX__AVATAR_IMAGE_SIZE_VALUES.medium

  return mxcToHttps(
    imageUrl,
    merge(
      {
        allowDirectLinks: false,
        allowRedirects: true,
        animated: opts?.animated ?? true,
        baseUrl: opts?.baseUrl,
        useAuthentication: true,
        ...(opts?.size !== 'full'
          ? {
              height: size,
              resizeMethod: 'crop',
              width: size,
            }
          : undefined),
      },
      opts,
    ),
  )
}

export function resolveUserId(maybeUserOrId: MaybeUserOrId | RoomMember) {
  if (typeof maybeUserOrId === 'string') return maybeUserOrId

  return maybeUserOrId.userId
}

export function resolveUserName(user: User | RoomMember | string | undefined) {
  if (isString(user)) return getDisplayNameFallback(user)

  if (user?.rawDisplayName) return user.rawDisplayName

  return getDisplayNameFallback(user?.userId)
}

export function parseUserId(userId: string | undefined) {
  if (!userId) {
    return {
      homeserver: t('common.unknown_homeserver'),
      name: t('common.unknown_name'),
    }
  }

  const match = userId.match(REGEX__MXID)
  assert(match, `failed to parse matrix user id: ${userId}`)

  const homeserver = match[3]!
  const name = match[2] || homeserver

  return {
    homeserver,
    name,
  }
}

export function getUserRoomImagePacks(client: MatrixClient) {
  return client.getAccountData(AccountDataEvent.PoniesEmoteRooms as any)?.getContent<UserRoomImagePackContent>()
}

export function addUserRoomImagePacks(
  content: UserRoomImagePackContent | EmptyObject | undefined,
  entries: { roomId: string; packIds: string[] }[],
): UserRoomImagePackContent {
  const newContent: UserRoomImagePackContent['rooms'] = cloneDeep(content?.rooms ?? {})

  for (const entry of entries) {
    if (isNil(newContent[entry.roomId])) {
      Object.assign(newContent, { [entry.roomId]: {} })
    }

    for (const packId of entry.packIds) {
      Object.assign(newContent[entry.roomId] as object, { [packId]: {} })
    }
  }

  return { rooms: newContent }
}

export function removeUserRoomImagePacks(
  content: UserRoomImagePackContent | undefined,
  entries: { roomId: string; packIds?: string[] }[],
): UserRoomImagePackContent {
  const newContent: UserRoomImagePackContent['rooms'] = cloneDeep(content?.rooms ?? {})

  for (const entry of entries) {
    if (!newContent[entry.roomId]) continue

    if (entry.packIds) {
      for (const packId of entry.packIds) {
        if (newContent[entry.roomId]![packId]) {
          delete newContent[entry.roomId]![packId]
        }
      }
    } else delete newContent[entry.roomId]
  }

  const rooms = omitBy(newContent, e => isEmptyObject(e)) ?? {}

  return { rooms } as UserRoomImagePackContent
}
