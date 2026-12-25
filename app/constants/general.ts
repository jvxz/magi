import { ICON__DIRECT_ROOM, ICON__EMOJI, ICON__ENCRYPTED, ICON__STICKER } from './icon.ts'

export type AppLayoutSlotName = (typeof GENERAL__APP_LAYOUT_SLOT_NAMES)[number]

export const GENERAL__APP_LAYOUT_SLOT_NAMES = ['aside-header', 'aside', 'page-header'] as const

export const GENERAL__ASIDE_DISPLAY_MODES = {
  get all() {
    return t('ui.display_mode.all')
  },
  get direct() {
    return t('ui.display_mode.direct')
  },
  get loose() {
    return t('ui.display_mode.loose')
  },
  get orphan() {
    return t('ui.display_mode.orphan')
  },
}

export const GENERAL__DEFAULT_RECENT_REACTIONS = ['😭', '❤️', '🔥', '🥺']

export const GENERAL__IMG_PLACEHOLDER_URL =
  'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'

export const GENERAL__PUBLIC_ROOM_PAGINATION_LIMIT = 36

export const GENERAL__SORT_SELECT_DIRS = ['asc', 'desc'] as const

export const GENERAL__SORT_SELECT_OPTIONS = [
  'name',
  'date-modified',
  'date-created',
  'last-active',
  'verified',
  'enabled',
] as const

export const GENERAL__TOAST_EXIT_MS = 150

export const GENERAL__TOOLTIP_ICON_META = {
  direct: {
    icon: ICON__DIRECT_ROOM,
    get text() {
      return t('ui.tooltip_icon.direct')
    },
  },
  encrypted: {
    icon: ICON__ENCRYPTED,
    get text() {
      return t('ui.tooltip_icon.encrypted')
    },
  },
  imagePackEmoji: {
    icon: ICON__EMOJI,
    get text() {
      return t('ui.tooltip_icon.image_pack_emoji')
    },
  },
  imagePackSticker: {
    icon: ICON__STICKER,
    get text() {
      return t('ui.tooltip_icon.image_pack_sticker')
    },
  },
} as const

export const GENERAL__TYPING_TIMEOUT_MS = 4000
