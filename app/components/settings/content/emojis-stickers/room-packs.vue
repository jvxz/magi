<script lang="ts" setup>
import { injectSettingsDialogContext } from '../../dialog.vue'
import { injectSettingsContentEmojisStickersContext } from '../emojis-stickers.vue'

const { animatePrevent, hasUnsavedChanges } = injectSettingsDialogContext()
const { unsavedChanges } = injectSettingsContentEmojisStickersContext()

const { client } = useMatrixClient()
const packs = useMatrixComputed(['onRoomStateUpdate', 'onRoomStateEvents'], () => getAllRoomImagePacks(client.value))

const isEnabled = (pack: RoomImagePack) => !!unsavedChanges.unsavedChanges.value.rooms[pack.roomId]?.[pack.stateKey]

const handleAdd = (pack: RoomImagePack) => {
  unsavedChanges.unsavedChanges.value = addUserRoomImagePacks(unsavedChanges.unsavedChanges.value, [
    { packIds: [pack.stateKey], roomId: pack.roomId },
  ])
}

const handleRemove = (pack: RoomImagePack) => {
  unsavedChanges.unsavedChanges.value = removeUserRoomImagePacks(unsavedChanges.unsavedChanges.value, [
    { packIds: [pack.stateKey], roomId: pack.roomId },
  ])
}
</script>

<template>
  <USettingCompositeImagePacks
    :label="$t('settings.image_packs.room')"
    sort-region="userSettingsRoomPacks"
    editable
    :packs
    :is-enabled
    :is-togglable="() => true"
    :links-enabled="!hasUnsavedChanges"
    @link-abort="animatePrevent"
    @add-pack="handleAdd"
    @remove-pack="handleRemove"
  />
</template>
