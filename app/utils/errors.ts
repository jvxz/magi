import { ConnectionError, MatrixError } from 'matrix-js-sdk'

// definition is generic per entry so a specific catalog error is not assignable to a raw CatalogError
export type AppError = Omit<CatalogError, 'definition'>

export const authErrors = defineErrorCatalog('auth', {
  EMAIL_IN_USE: {
    get message() {
      return t('errors.auth.email_in_use')
    },
  },
  EMAIL_RATE_LIMITED: {
    get fix() {
      return t('errors.auth.email_rate_limited_fix')
    },
    message: ({ retryInMs }: { retryInMs?: number }) =>
      isUndefined(retryInMs)
        ? t('errors.auth.email_rate_limited')
        : t('errors.auth.email_rate_limited_for', { seconds: Math.ceil(retryInMs / 1000) }),
  },
  HOMESERVER_ERROR: {
    get fix() {
      return t('errors.auth.homeserver_error_fix')
    },
    get message() {
      return t('errors.auth.homeserver_error')
    },
  },
  HOMESERVER_RESOLVE_FAILED: {
    get message() {
      return t('errors.auth.homeserver_resolve_failed')
    },
  },
  HOMESERVER_UNREACHABLE: {
    get fix() {
      return t('errors.auth.homeserver_unreachable_fix')
    },
    get message() {
      return t('errors.auth.homeserver_unreachable')
    },
  },
  INVALID_HOMESERVER: {
    get fix() {
      return t('errors.auth.invalid_homeserver_fix')
    },
    get message() {
      return t('errors.auth.invalid_homeserver')
    },
  },
  LOGIN_FAILED: {
    get message() {
      return t('errors.auth.login_failed')
    },
  },
  POPUP_BLOCKED: {
    get fix() {
      return t('errors.auth.popup_blocked_fix')
    },
    get message() {
      return t('errors.auth.popup_blocked')
    },
  },
  REGISTRATION_DISABLED: {
    get message() {
      return t('errors.auth.registration_disabled')
    },
    get why() {
      return t('errors.auth.registration_disabled_why')
    },
  },
  REGISTRATION_FAILED: {
    get message() {
      return t('errors.auth.registration_failed')
    },
  },
  UNSUPPORTED_REGISTRATION_STEPS: {
    get message() {
      return t('errors.auth.unsupported_registration_steps')
    },
    get why() {
      return t('errors.auth.unsupported_registration_steps_why')
    },
  },
})

export const uploadErrors = defineErrorCatalog('upload', {
  FILES_INVALID: {
    get fix() {
      return t('errors.upload.files_invalid_fix')
    },
    message: ({
      count,
      acceptableType,
      why: _,
    }: {
      count: number
      acceptableType: ValidatableFiles
      why: string /* purely for forced type, unused */
    }) => ({ image: () => t('errors.upload.files_not_image', {}, count) })[acceptableType](),
  },
  FILES_TOO_LARGE: {
    get fix() {
      return t('errors.upload.files_too_large_fix')
    },
    message: ({
      count,
      maxSize,
      why: _,
    }: {
      count: number
      maxSize: number
      why: string /* purely for forced type, unused */
    }) => t('errors.upload.files_too_large', { size: formatBytes(maxSize) }, count),
  },
  FILE_TOO_LARGE: {
    get fix() {
      return t('errors.upload.file_too_large_fix')
    },
    message: ({ maxSize }: { maxSize?: number }) =>
      isUndefined(maxSize)
        ? t('errors.upload.file_too_large')
        : t('errors.upload.file_larger_than', { size: formatBytes(maxSize) }),
    get why() {
      return t('errors.upload.file_too_large_why')
    },
  },
  UPLOAD_FAILED: {
    get message() {
      return t('errors.upload.upload_failed')
    },
  },
})

export const roomErrors = defineErrorCatalog('room', {
  CREATE_FAILED: {
    get message() {
      return t('errors.room.create_failed')
    },
  },
  EVENT_SEND_FAILED: {
    get message() {
      return t('errors.room.event_send_failed')
    },
  },
  JOIN_FAILED: {
    message: ({ room }: { room: string }) => t('errors.room.join_failed', { room }),
  },
  LEAVE_FAILED: {
    message: ({ room }: { room: string }) => t('errors.room.leave_failed', { room }),
  },
  MISSING_PERMISSION: {
    message: ({ key }: { key: string }) => t('errors.room.missing_permission', { key }),
  },
  REACT_FAILED: {
    message: ({ reaction }: { reaction?: string }) =>
      reaction ? t('errors.room.react_failed_with', { reaction }) : t('errors.room.react_failed'),
  },
  REDACT_FAILED: {
    get message() {
      return t('errors.room.redact_failed')
    },
  },
  SAVE_SETTINGS_FAILED: {
    message: ({ room }: { room: string }) => t('errors.room.save_settings_failed', { room }),
  },
  UNREACT_FAILED: {
    message: ({ reaction }: { reaction?: string }) =>
      reaction ? t('errors.room.unreact_failed_with', { reaction }) : t('errors.room.unreact_failed'),
  },
})

export const imagePackErrors = defineErrorCatalog('imagePack', {
  CREATION_FAILED: {
    get message() {
      return t('errors.image_pack.creation_failed')
    },
  },
  DELETED_WHILE_VIEWING: {
    message: ({ packName }: { packName: string }) => t('errors.image_pack.deleted_title', { name: packName }),
    get why() {
      return t('errors.image_pack.deleted_while_viewing_why')
    },
  },
  EDIT_FAILED: {
    get message() {
      return t('errors.image_pack.edit_failed')
    },
  },
})

export const clientErrors = defineErrorCatalog('client', {
  ACCOUNT_DATA_CREATION_FAILED: {
    get message() {
      return t('errors.client.account_data_creation_failed')
    },
  },
  RESYNC_FAILED: {
    get message() {
      return t('errors.client.resync_failed')
    },
  },
})

export const deviceErrors = defineErrorCatalog('device', {
  RENAME_FAILED: {
    get message() {
      return t('errors.device.rename_failed')
    },
  },
})

export function resolveErrorReason(error: unknown) {
  if (error instanceof ConnectionError /* matrix-js-sdk network error */) return t('errors.network_unreachable')
  if (error instanceof MatrixError) return error.data.error ?? error.message
  if (isError(error)) return error.message
}

// https://github.com/cinnyapp/cinny/blob/5e00d517ebd6b77663e41bcbe888b37df6d3b3d9/src/app/cs-errorcode.ts
export enum MatrixErrorCode {
  M_FORBIDDEN = 'M_FORBIDDEN',
  M_UNKNOWN_TOKEN = 'M_UNKNOWN_TOKEN',
  M_MISSING_TOKEN = 'M_MISSING_TOKEN',
  M_BAD_JSON = 'M_BAD_JSON',
  M_NOT_JSON = 'M_NOT_JSON',
  M_NOT_FOUND = 'M_NOT_FOUND',
  M_LIMIT_EXCEEDED = 'M_LIMIT_EXCEEDED',
  M_UNRECOGNIZED = 'M_UNRECOGNIZED',
  M_UNKNOWN = 'M_UNKNOWN',

  M_UNAUTHORIZED = 'M_UNAUTHORIZED',
  M_USER_DEACTIVATED = 'M_USER_DEACTIVATED',
  M_USER_IN_USE = 'M_USER_IN_USE',
  M_INVALID_USERNAME = 'M_INVALID_USERNAME',
  M_WEAK_PASSWORD = 'M_WEAK_PASSWORD',
  M_PASSWORD_TOO_SHORT = 'M_PASSWORD_TOO_SHORT',
  M_ROOM_IN_USE = 'M_ROOM_IN_USE',
  M_INVALID_ROOM_STATE = 'M_INVALID_ROOM_STATE',
  M_THREEPID_IN_USE = 'M_THREEPID_IN_USE',
  M_THREEPID_NOT_FOUND = 'M_THREEPID_NOT_FOUND',
  M_THREEPID_AUTH_FAILED = 'M_THREEPID_AUTH_FAILED',
  M_THREEPID_DENIED = 'M_THREEPID_DENIED',
  M_SERVER_NOT_TRUSTED = 'M_SERVER_NOT_TRUSTED',
  M_UNSUPPORTED_ROOM_VERSION = 'M_UNSUPPORTED_ROOM_VERSION',
  M_INCOMPATIBLE_ROOM_VERSION = 'M_INCOMPATIBLE_ROOM_VERSION',
  M_BAD_STATE = 'M_BAD_STATE',
  M_GUEST_ACCESS_FORBIDDEN = 'M_GUEST_ACCESS_FORBIDDEN',
  M_CAPTCHA_NEEDED = 'M_CAPTCHA_NEEDED',
  M_CAPTCHA_INVALID = 'M_CAPTCHA_INVALID',
  M_MISSING_PARAM = 'M_MISSING_PARAM',
  M_INVALID_PARAM = 'M_INVALID_PARAM',
  M_TOO_LARGE = 'M_TOO_LARGE',
  M_EXCLUSIVE = 'M_EXCLUSIVE',
  M_RESOURCE_LIMIT_EXCEEDED = 'M_RESOURCE_LIMIT_EXCEEDED',
  M_CANNOT_LEAVE_SERVER_NOTICE_ROOM = 'M_CANNOT_LEAVE_SERVER_NOTICE_ROOM',
}

// control flow only, never shown in the ui

export class UIACancellationError extends Error {
  override name = 'UIACancellationError'
}

export class UIALegacyUnsupportedError extends Error {
  override name = 'UIALegacyUnsupportedError'
}
