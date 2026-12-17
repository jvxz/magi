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
  FILE_TOO_LARGE: {
    fix: 'Pick a smaller file or compress it first',
    message: ({ maxSize }: { maxSize?: number }) =>
      isUndefined(maxSize) ? 'File is too large' : `File is larger than ${formatBytes(maxSize)}`,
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

export const clientErrors = defineErrorCatalog('client', {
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
