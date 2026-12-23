<script lang="ts">
const meta = SETTINGS__ITEM_METADATA.messaging.visibleEventTypes

const settingGroups: {
  title: string
  settings: { key: TimelineToggle; title: string; icon: string }[]
}[] = [
  {
    settings: [
      { icon: ICON__JOIN, key: 'joinsLeaves', title: 'Joins & leaves' },
      { icon: ICON__INVITE, key: 'invitesKnocks', title: 'Invites & knocks' },
      { icon: ICON__BAN, key: 'moderation', title: 'Kicks & bans' },
      { icon: ICON__DISPLAY_NAME, key: 'profile', title: 'Profile changes' },
    ],
    title: 'Members',
  },
  {
    settings: [
      { icon: ICON__JOIN, key: EventType.RoomJoinRules, title: 'Join rules' },
      { icon: ICON__ROOM_GUEST_ACCESS, key: EventType.RoomGuestAccess, title: 'Guest access' },
      { icon: ICON__CANONICAL_ALIAS, key: EventType.RoomCanonicalAlias, title: 'Primary alias' },
    ],
    title: 'Room settings',
  },
  {
    settings: [
      { icon: ICON__ROOM_NAME, key: EventType.RoomName, title: 'Name' },
      { icon: ICON__ROOM_TOPIC, key: EventType.RoomTopic, title: 'Topic' },
      { icon: ICON__AVATAR, key: EventType.RoomAvatar, title: 'Avatar' },
      { icon: ICON__ENCRYPTED, key: EventType.RoomEncryption, title: 'Encryption' },
      { icon: ICON__IMAGE_PACK, key: CustomEventType.PoniesRoomEmotes, title: 'Emoji & stickers' },
    ],
    title: 'Room profile',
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

  <USettingGroupRoot v-for="group in settingGroups" :key="group.title">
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
