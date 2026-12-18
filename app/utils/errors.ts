import { ConnectionError, MatrixError } from 'matrix-js-sdk'

// definition is generic per entry so a specific catalog error is not assignable to a raw CatalogError
export type AppError = Omit<CatalogError, 'definition'>

export const authErrors = defineErrorCatalog('auth', {
  EMAIL_IN_USE: {
    message: 'This email is already in use',
  },
  EMAIL_RATE_LIMITED: {
    fix: 'Wait, then try again',
    message: ({ retryInMs }: { retryInMs?: number }) =>
      `Email requests are rate limited${isUndefined(retryInMs) ? '' : ` for ${Math.ceil(retryInMs / 1000)}s`}`,
  },
  HOMESERVER_ERROR: {
    fix: 'Try again shortly, or try a different homeserver',
    message: 'The homeserver returned an error',
  },
  HOMESERVER_RESOLVE_FAILED: {
    message: 'Failed to resolve homeserver',
  },
  HOMESERVER_UNREACHABLE: {
    fix: 'Check the URL for typos',
    message: "Couldn't reach the homeserver",
  },
  INVALID_HOMESERVER: {
    fix: 'Check the URL for typos',
    message: 'Invalid homeserver',
  },
  LOGIN_FAILED: {
    message: 'Failed to log in',
  },
  POPUP_BLOCKED: {
    fix: 'Allow popups for this site to continue with SSO',
    message: 'Popup blocked',
  },
  REGISTRATION_DISABLED: {
    message: 'Registration disabled',
    why: 'This homeserver has disabled users from creating new accounts',
  },
  REGISTRATION_FAILED: {
    message: 'Failed to register',
  },
  UNSUPPORTED_REGISTRATION_STEPS: {
    message: 'Registration unsupported',
    why: "This homeserver needs registration steps Magi doesn't support yet",
  },
})

export const uploadErrors = defineErrorCatalog('upload', {
  FILES_INVALID: {
    fix: 'Copy the error to see which ones',
    message: ({
      count,
      acceptableType,
      why: _,
    }: {
      count: number
      acceptableType: ValidatableFiles
      why: string /* purely for forced type, unused */
    }) =>
      `${count} ${handlePlural(count, 'files are', 'file is')} not a ${acceptableType} ${handlePlural(count, 'files', 'file')}`,
  },
  FILES_TOO_LARGE: {
    fix: 'Copy the error to see which ones',
    message: ({
      count,
      maxSize,
      why: _,
    }: {
      count: number
      maxSize: number
      why: string /* purely for forced type, unused */
    }) => `${count} ${handlePlural(count, 'files are', 'file is')} larger than ${formatBytes(maxSize)}`,
  },
  FILE_TOO_LARGE: {
    fix: 'Pick a smaller file or compress it first',
    message: ({ maxSize }: { maxSize?: number }) =>
      isUndefined(maxSize) ? 'File is too large' : `File is larger than ${formatBytes(maxSize)}`,
    why: 'Your homeserver denies files larger than a certain size',
  },
  UPLOAD_FAILED: {
    message: 'Failed to upload file',
  },
})

export const roomErrors = defineErrorCatalog('room', {
  CREATE_FAILED: {
    message: 'Failed to create chat',
  },
  EVENT_SEND_FAILED: {
    message: 'Event failed to send',
  },
  JOIN_FAILED: {
    message: ({ room }: { room: string }) => `Failed to join ${room}`,
  },
  LEAVE_FAILED: {
    message: ({ room }: { room: string }) => `Failed to leave ${room}`,
  },
  MISSING_PERMISSION: {
    message: ({ key }: { key: string }) => `Missing permission to change ${key}`,
  },
  REACT_FAILED: {
    message: ({ reaction }: { reaction?: string }) =>
      reaction ? `Failed to react with ${reaction}` : 'Failed to react',
  },
  REDACT_FAILED: {
    message: 'Failed to delete message',
  },
  SAVE_SETTINGS_FAILED: {
    message: ({ room }: { room: string }) => `Failed to save ${room} settings`,
  },
  UNREACT_FAILED: {
    message: ({ reaction }: { reaction?: string }) =>
      reaction ? `Failed to remove ${reaction} reaction` : 'Failed to remove reaction',
  },
})

export const imagePackErrors = defineErrorCatalog('imagePack', {
  CREATION_FAILED: {
    message: 'Failed to create image pack',
  },
  DELETED_WHILE_VIEWING: {
    message: ({ packName }: { packName: string }) => `"${packName}" deleted`,
    why: 'The image pack was deleted while you were viewing it',
  },
  EDIT_FAILED: {
    message: 'Failed to edit image pack',
  },
})

export const clientErrors = defineErrorCatalog('client', {
  ACCOUNT_DATA_CREATION_FAILED: {
    message: 'Failed to mutate account data',
  },
  RESYNC_FAILED: {
    message: 'Failed to re-sync Magi',
  },
})

export const deviceErrors = defineErrorCatalog('device', {
  RENAME_FAILED: {
    message: 'Failed to rename device',
  },
})

export function resolveErrorReason(error: unknown) {
  if (error instanceof ConnectionError /* matrix-js-sdk network error */)
    return "Couldn't reach the server. Check your connection"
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
