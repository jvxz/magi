import type { ImageInfo as MatrixImageInfo, ImageContent as MatrixImageContent } from 'matrix-js-sdk/lib/types'

import type { UserRoomImagePackContent } from '~/utils/matrix/types'

declare module 'matrix-js-sdk/lib/@types/event' {
  interface AccountDataEvents {
    'im.ponies.emote_rooms': UserRoomImagePackContent
    'im.ponies.user_emotes': ImagePackContent
  }

  interface StateEvents {
    'im.ponies.room_emotes': ImagePackContent
  }
}

declare module 'matrix-js-sdk' {
  interface AccountDataEvents {
    'm.direct': Record<string, string[]>
  }

  interface ImageInfo extends MatrixImageInfo {
    'xyz.amorgan.blurhash'?: string
  }

  interface ImageContent extends MatrixImageContent {
    info?: ImageInfo
  }
}

declare module 'matrix-js-sdk/lib/@types/event' {
  type AccountDataEvents = AccountDataEvent
}

export {}
