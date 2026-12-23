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
    title: 'Accessibility',
  },
  advanced: {
    icon: ICON__ADVANCED,
    key: 'advanced',
    title: 'Advanced',
  },
  appearance: {
    icon: ICON__APPEARANCE,
    key: 'appearance',
    title: 'Appearance',
  },
  devices: {
    icon: ICON__DEVICE,
    key: 'devices',
    title: 'Devices',
  },
  'emojis-stickers': {
    icon: ICON__EMOJI,
    key: 'emojis-stickers',
    title: 'Emojis & stickers',
  },
  general: {
    icon: ICON__SETTINGS,
    key: 'general',
    title: 'General',
  },
  messaging: {
    icon: ICON__MESSAGE,
    key: 'messaging',
    title: 'Messaging',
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
      description: 'Whether to enable animations in the app',
      options: [true, false],
      title: 'UI animations',
    },
  },
  advanced: {
    developerMode: {
      description: 'Enable developer mode',
      title: 'Developer mode',
    },
    resync: {
      description:
        'Delete all cached data in Magi and fetch fresh data from the homeserver. This may fix some issues if you are having issues with state in the app.',
      title: 'Re-sync Magi',
    },
  },
  appearance: {
    palette: {
      description: 'Color palette of the app',
      title: 'Color palette',
    },
    useSystem: {
      description: "Use system's default font instead of Magi's custom font",
      title: 'System font',
    },
  },
  devices: {},
  'emojis-stickers': {},
  general: {},
  messaging: {
    typingEvents: {
      description: 'Share your typing status with the current room',
      title: 'Emit typing status',
    },
    visibleEventTypes: {
      description: 'Choose which system events show up in the event list',
      title: 'Visible system event types',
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
