<script lang="ts" setup>
import type { RoomEncryptionEventContent } from 'matrix-js-sdk/lib/types'

import { EventType, JoinRule, Visibility } from 'matrix-js-sdk'

import { injectRoomSettingsDialogContext } from '../../room-settings.vue'

const { room, unsavedChanges, permissions, isEdited, isSpace } = injectRoomSettingsDialogContext()

const supportsKnock = useRoomSupporting(room, 'knock')
const validJoinRules = computed(() =>
  MATRIX__JOIN_RULE_SETTABLE_RULES.filter(r => supportsKnock.value || r !== JoinRule.Knock),
)

const directoryVisibility = computed({
  get: () => unsavedChanges.value.directoryVisibility === Visibility.Public,
  set: (value: boolean) => (unsavedChanges.value.directoryVisibility = value ? Visibility.Public : Visibility.Private),
})
const isPendingDiscoveryVisibility = useIsKeyFetching('roomDirectoryVisibility', () => room.value.roomId)

const isRoomEncrypted = useRoomComputed(room, isEncrypted)
const isRoomEncryptedDraft = computed({
  get: () => !!unsavedChanges.value['m.room.encryption'].algorithm,
  set: (encrypted: boolean) => {
    if (isRoomEncrypted.value) return

    if (encrypted) unsavedChanges.value['m.room.encryption'].algorithm = 'm.megolm.v1.aes-sha2'
    else unsavedChanges.value['m.room.encryption'] = {} as RoomEncryptionEventContent
  },
})
</script>

<template>
  <USettingGroupRoot variant="top">
    <USettingGroupHeader>
      <USettingGroupTitle>{{ $t('dialog.room_settings.access.title') }}</USettingGroupTitle>
    </USettingGroupHeader>

    <USettingGroupContent>
      <!-- space access -->
      <USettingGroupItem variant="raised">
        <USettingComposite
          :label="
            isSpace
              ? $t('dialog.room_settings.access.join_label.space')
              : $t('dialog.room_settings.access.join_label.room')
          "
          :description="
            isSpace
              ? $t('dialog.room_settings.access.join_description.space')
              : $t('dialog.room_settings.access.join_description.room')
          "
        >
          <USelectRoot
            v-model:model-value="unsavedChanges['m.room.join_rules'].join_rule"
            :disabled="!permissions.canEditJoinRules.value"
          >
            <UChip :show="isEdited(s => s['m.room.join_rules'])">
              <USelectTrigger variant="soft-raised">
                {{ MATRIX__JOIN_RULE_NAME_MAP[unsavedChanges['m.room.join_rules'].join_rule] }}
              </USelectTrigger>
            </UChip>

            <USelectContent align="end">
              <USelectItem v-for="rule in validJoinRules" :key="rule" :value="rule">
                <USelectItemText>
                  {{ MATRIX__JOIN_RULE_NAME_MAP[rule] }}
                </USelectItemText>
              </USelectItem>
            </USelectContent>
          </USelectRoot>
        </USettingComposite>
      </USettingGroupItem>

      <USettingGroupSeparator />

      <!-- directory visibility -->
      <USettingGroupItem variant="raised">
        <USettingComposite
          v-slot="{ id }"
          :label="$t('dialog.room_settings.access.directory_label')"
          :description="
            isSpace
              ? $t('dialog.room_settings.access.directory_description.space')
              : $t('dialog.room_settings.access.directory_description.room')
          "
          :is-loading="isPendingDiscoveryVisibility"
        >
          <UChip :show="isEdited(s => s.directoryVisibility)" :ui="{ base: '-top-0.75 -right-0.75' }">
            <USwitch
              :id
              v-model:model-value="directoryVisibility"
              variant="raised"
              class="border-surface-top bg-surface-top"
              :disabled="isPendingDiscoveryVisibility || !permissions.canEditDirectoryVisibility.value"
            />
          </UChip>
        </USettingComposite>
      </USettingGroupItem>

      <USettingGroupSeparator />

      <!-- history visibility -->
      <USettingGroupItem variant="raised">
        <USettingComposite
          :label="$t('dialog.room_settings.access.history_label')"
          :description="$t('dialog.room_settings.access.history_description')"
        >
          <USelectRoot
            v-model:model-value="unsavedChanges['m.room.history_visibility'].history_visibility"
            :disabled="!permissions.canEditHistoryVisibility.value"
          >
            <UChip :show="isEdited(s => s['m.room.history_visibility'])">
              <USelectTrigger variant="soft-raised">
                {{
                  MATRIX__HISTORY_VISIBILITY_OPTIONS[unsavedChanges['m.room.history_visibility'].history_visibility]
                    .label
                }}
              </USelectTrigger>
            </UChip>

            <USelectContent align="end">
              <USelectRichItem
                v-for="(option, value) in MATRIX__HISTORY_VISIBILITY_OPTIONS"
                :key="value"
                :value
                :text-value="option.label"
              >
                <USelectRichItemTitle>{{ option.label }}</USelectRichItemTitle>
                <USelectRichItemDescription>{{ option.description }}</USelectRichItemDescription>
              </USelectRichItem>
            </USelectContent>
          </USelectRoot>
        </USettingComposite>
      </USettingGroupItem>

      <USettingGroupSeparator />

      <!-- room encryption -->
      <USettingGroupItem v-if="!isSpace" variant="raised">
        <USettingComposite
          :label="$t('dialog.room_settings.encryption.title')"
          :description="$t('dialog.room_settings.encryption.description')"
        >
          <UTooltipRoot :disabled="!isRoomEncrypted">
            <UChip :show="isEdited(s => s['m.room.encryption'])">
              <UTooltipTrigger as-child>
                <div tabindex="-1">
                  <USwitch
                    v-model:model-value="isRoomEncryptedDraft"
                    :disabled="isRoomEncrypted || !permissions.canSendStateEvent(EventType.RoomEncryption)"
                    variant="top"
                  />
                </div>
              </UTooltipTrigger>
            </UChip>

            <UTooltipContent>{{ $t('dialog.room_settings.encryption.tooltip') }}</UTooltipContent>
          </UTooltipRoot>
        </USettingComposite>
      </USettingGroupItem>
    </USettingGroupContent>
  </USettingGroupRoot>
</template>
