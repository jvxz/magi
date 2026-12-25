<script lang="ts" setup>
import { injectRoomSettingsDialogContext } from '../room-settings.vue'

const { unsavedChanges, isEdited, permissions } = injectRoomSettingsDialogContext()
</script>

<template>
  <div class="flex flex-col gap-4">
    <USettingGroupRoot>
      <USettingGroupContent>
        <USettingGroupItem variant="raised">
          <USettingComposite
            :label="$t('dialog.room_settings.permissions.default_label')"
            :description="$t('dialog.room_settings.permissions.default_description')"
          >
            <UChip :show="isEdited(s => s['m.room.power_levels'].users_default)">
              <UNumberField
                v-model:model-value="unsavedChanges['m.room.power_levels'].users_default"
                :disabled="!permissions.canEditPowerLevels.value"
                :default-value="0"
                :max="MATRIX__POWERLEVEL_MAX"
                :min="MATRIX__POWERLEVEL_MIN"
                variant="top"
                class="w-36"
              />
            </UChip>
          </USettingComposite>
        </USettingGroupItem>
      </USettingGroupContent>
    </USettingGroupRoot>

    <DialogRoomSettingsPermissionsGroups />
  </div>
</template>
