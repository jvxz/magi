import { MatrixError } from 'matrix-js-sdk'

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
  JOIN_FAILED: {
    message: ({ room }: { room: string }) => `Failed to join ${room}`,
  },
  LEAVE_FAILED: {
    message: ({ room }: { room: string }) => `Failed to leave ${room}`,
  },
  REDACT_FAILED: {
    message: 'Failed to delete message',
  },
  SAVE_SETTINGS_FAILED: {
    message: ({ room }: { room: string }) => `Failed to save ${room} settings`,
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
  if (error instanceof MatrixError) return error.data.error ?? error.message
  if (isError(error)) return error.message
}
