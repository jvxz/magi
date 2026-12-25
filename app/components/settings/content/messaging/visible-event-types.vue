<script lang="ts">
const meta = SETTINGS__ITEM_METADATA.messaging.visibleEventTypes

const settingGroups: {
  title: string
  settings: { key: TimelineToggle; title: string; icon: string }[]
}[] = [
  {
    settings: [
      {
        icon: ICON__JOIN,
        key: 'joinsLeaves',
        get title() {
          return t('settings.visible_events.joins_leaves')
        },
      },
      {
        icon: ICON__INVITE,
        key: 'invitesKnocks',
        get title() {
          return t('settings.visible_events.invites_knocks')
        },
      },
      {
        icon: ICON__BAN,
        key: 'moderation',
        get title() {
          return t('settings.visible_events.kicks_bans')
        },
      },
      {
        icon: ICON__DISPLAY_NAME,
        key: 'profile',
        get title() {
          return t('settings.visible_events.profile_changes')
        },
      },
    ],
    get title() {
      return t('common.members')
    },
  },
  {
    settings: [
      {
        icon: ICON__JOIN,
        key: EventType.RoomJoinRules,
        get title() {
          return t('settings.visible_events.join_rules')
        },
      },
      {
        icon: ICON__ROOM_GUEST_ACCESS,
        key: EventType.RoomGuestAccess,
        get title() {
          return t('settings.visible_events.guest_access')
        },
      },
      {
        icon: ICON__CANONICAL_ALIAS,
        key: EventType.RoomCanonicalAlias,
        get title() {
          return t('settings.visible_events.primary_alias')
        },
      },
    ],
    get title() {
      return t('settings.visible_events.group.room_settings')
    },
  },
  {
    settings: [
      {
        icon: ICON__ROOM_NAME,
        key: EventType.RoomName,
        get title() {
          return t('settings.visible_events.name')
        },
      },
      {
        icon: ICON__ROOM_TOPIC,
        key: EventType.RoomTopic,
        get title() {
          return t('common.topic')
        },
      },
      {
        icon: ICON__AVATAR,
        key: EventType.RoomAvatar,
        get title() {
          return t('settings.visible_events.avatar')
        },
      },
      {
        icon: ICON__ENCRYPTED,
        key: EventType.RoomEncryption,
        get title() {
          return t('settings.visible_events.encryption')
        },
      },
      {
        icon: ICON__IMAGE_PACK,
        key: CustomEventType.PoniesRoomEmotes,
        get title() {
          return t('settings.visible_events.emoji_stickers')
        },
      },
    ],
    get title() {
      return t('settings.visible_events.group.room_profile')
    },
  },
]
</script>

<script lang="ts" setup>
import { EventType } from 'matrix-js-sdk'

import { injectSettingsContentMessagingContext } from '../messaging.vue'

const { unsavedChanges } = injectSettingsContentMessagingContext()
</script>

<template>
  <USettingRoot>
    <USettingHeader>
      <USettingTitle>
        {{ meta.title }}
      </USettingTitle>
      <USettingDescription>
        {{ meta.description }}
      </USettingDescription>
    </USettingHeader>
  </USettingRoot>

  <USettingGroupRoot v-for="group in settingGroups" :key="group.settings[0]!.key">
    <USettingGroupHeader>
      <USettingGroupTitle>
        {{ group.title }}
      </USettingGroupTitle>
    </USettingGroupHeader>
    <USettingGroupContent>
      <template v-for="(setting, i) in group.settings" :key="setting.key">
        <USettingGroupSeparator v-if="i" />
        <USettingGroupItem variant="raised">
          <USettingSwitch v-model="unsavedChanges.unsavedChanges.value.visibleEventTypes[setting.key]" variant="top">
            <template #description>
              <USettingTitle>
                <Icon :name="setting.icon" />
                <span>
                  {{ setting.title }}
                </span>
              </USettingTitle>
            </template>
          </USettingSwitch>
        </USettingGroupItem>
      </template>
    </USettingGroupContent>
  </USettingGroupRoot>
</template>
