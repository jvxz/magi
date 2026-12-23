import type { ImageInfo as MatrixImageInfo, ImageContent as MatrixImageContent } from 'matrix-js-sdk/lib/types'

import type { CustomEventType } from '~/constants/matrix/enum'
import type { AccountDataEvent, RoomEmotesEventContent, UserRoomImagePackContent } from '~/utils/matrix/types'

declare module 'matrix-js-sdk/lib/@types/event' {
  interface AccountDataEvents {
    [AccountDataEvent.PoniesEmoteRooms]: UserRoomImagePackContent
    [AccountDataEvent.PoniesUserEmotes]: RoomEmotesEventContent
  }

  interface StateEvents {
    [CustomEventType.PoniesRoomEmotes]: RoomEmotesEventContent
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

export {}
