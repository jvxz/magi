import type { PublicRuntimeConfig } from 'nuxt/schema'

import { EventType } from 'matrix-js-sdk'

import {
  ICON__ACCESSIBILITY,
  ICON__ADVANCED,
  ICON__APPEARANCE,
  ICON__DEVICE,
  ICON__MESSAGE,
  ICON__SETTINGS,
} from './icon'

export interface Settings {
  appearance: {
    useSystem: boolean
    palette: PublicRuntimeConfig['colorModes'][number]
  }
  accessibility: {
    uiAnimations: boolean
  }
  advanced: {
    resync: undefined
    developerMode: boolean
  }
  messaging: {
    typingEvents: boolean
    visibleEventTypes: Record<TimelineToggle, boolean>
  }
  devices: object
  general: object
  'emojis-stickers': object
}

export type SettingsCategory = (typeof SETTINGS__CATEGORIES)[number]

export type SettingsCategoryValue<T extends SettingsCategory> = Settings[T]

export const SETTINGS__CATEGORIES = [
  'general',
  'appearance',
  'messaging',
  'emojis-stickers',
  'devices',
  'accessibility',
  'advanced',
] as const

export const SETTINGS__CATEGORY_METADATA: SettingsCategoryMetadata = {
  accessibility: {
    icon: ICON__ACCESSIBILITY,
    key: 'accessibility',
    get title() {
      return t('settings.category.accessibility')
    },
  },
  advanced: {
    icon: ICON__ADVANCED,
    key: 'advanced',
    get title() {
      return t('settings.category.advanced')
    },
  },
  appearance: {
    icon: ICON__APPEARANCE,
    key: 'appearance',
    get title() {
      return t('settings.category.appearance')
    },
  },
  devices: {
    icon: ICON__DEVICE,
    key: 'devices',
    get title() {
      return t('settings.category.devices')
    },
  },
  'emojis-stickers': {
    icon: ICON__EMOJI,
    key: 'emojis-stickers',
    get title() {
      return t('common.emojis_stickers')
    },
  },
  general: {
    icon: ICON__SETTINGS,
    key: 'general',
    get title() {
      return t('common.general')
    },
  },
  messaging: {
    icon: ICON__MESSAGE,
    key: 'messaging',
    get title() {
      return t('common.messaging')
    },
  },
}

export const SETTINGS__DEFAULT_TAB: SettingsCategory = 'accessibility'

export const SETTINGS__DEFAULTS: EnforcedSettingsKeys<Settings> = {
  accessibility: {
    uiAnimations: true,
  },
  advanced: {
    developerMode: false,
    resync: undefined,
  },
  appearance: {
    palette: 'default',
    useSystem: false,
  },
  devices: {},
  'emojis-stickers': {},
  general: {},
  messaging: {
    typingEvents: true,
    visibleEventTypes: {
      invitesKnocks: true,
      joinsLeaves: true,
      moderation: true,
      profile: false,
      [EventType.RoomName]: true,
      [EventType.RoomAvatar]: true,
      [EventType.RoomTopic]: true,
      [EventType.RoomJoinRules]: true,
      [EventType.RoomGuestAccess]: true,
      [EventType.RoomCanonicalAlias]: true,
      [EventType.RoomEncryption]: true,
      [CustomEventType.PoniesRoomEmotes]: true,
    },
  },
}

export const SETTINGS__ITEM_METADATA: SettingsItemMetadata = {
  accessibility: {
    uiAnimations: {
      get description() {
        return t('settings.item.ui_animations.description')
      },
      options: [true, false],
      get title() {
        return t('settings.item.ui_animations.title')
      },
    },
  },
  advanced: {
    developerMode: {
      get description() {
        return t('settings.item.developer_mode.description')
      },
      get title() {
        return t('settings.item.developer_mode.title')
      },
    },
    resync: {
      get description() {
        return t('settings.item.resync.description')
      },
      get title() {
        return t('settings.item.resync.title')
      },
    },
  },
  appearance: {
    palette: {
      get description() {
        return t('settings.item.palette.description')
      },
      get title() {
        return t('settings.item.palette.title')
      },
    },
    useSystem: {
      get description() {
        return t('settings.item.system_font.description')
      },
      get title() {
        return t('settings.item.system_font.title')
      },
    },
  },
  devices: {},
  'emojis-stickers': {},
  general: {},
  messaging: {
    typingEvents: {
      get description() {
        return t('settings.item.typing_events.description')
      },
      get title() {
        return t('settings.item.typing_events.title')
      },
    },
    visibleEventTypes: {
      get description() {
        return t('settings.item.visible_event_types.description')
      },
      get title() {
        return t('settings.item.visible_event_types.title')
      },
    },
  },
}

type EnforcedSettingsKeys<T extends Record<string, any>> = {
  [K in keyof T]: K extends SettingsCategory ? T[K] : never
}

interface SettingsMetadataItem<T> {
  title: string
  description: string
  options?: T[]
}

type SettingsCategoryMetadata = {
  [K in SettingsCategory]: {
    title: string
    icon: string
    key: K
  }
}

type SettingsItemMetadata = {
  [K in SettingsCategory]: {
    [T in keyof SettingsCategoryValue<K>]: SettingsMetadataItem<SettingsCategoryValue<K>[T]>
  }
}
