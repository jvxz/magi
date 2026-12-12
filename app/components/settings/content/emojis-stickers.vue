<script lang="ts">
import { injectSettingsDialogContext } from '../dialog.vue'

export interface SettingsContentEmojisStickersContext {
  unsavedChanges: ReturnType<typeof useUnsavedChanges<UserRoomImagePackContent>>
}

export const [injectSettingsContentEmojisStickersContext, provideSettingsContentEmojisStickersContext] =
  createContext<SettingsContentEmojisStickersContext>('SettingsContentEmojisStickers')
</script>

<script lang="ts" setup>
const { hasUnsavedChanges, onConfirm, onReset } = injectSettingsDialogContext()

const { client } = useMatrixClient()
const userRoomImagePacks = useMatrixComputed('onSync', () => getUserRoomImagePacks(client.value))
const { editAccountData } = useClientActions()
const unsavedChanges = useUnsavedChanges<UserRoomImagePackContent>(
  toRef(() => ({ rooms: userRoomImagePacks.value?.rooms ?? {} })),
  newContent => editAccountData.mutate({ content: newContent, event: 'im.ponies.emote_rooms' }),
)

onConfirm(() => unsavedChanges.commitChanges())
onReset(() => unsavedChanges.resetChanges())

syncRef(unsavedChanges.isDirty, hasUnsavedChanges, { direction: 'ltr' })

provideSettingsContentEmojisStickersContext({
  unsavedChanges,
})
</script>

<template>
  <SettingsContentLayout>
    <SettingsContentEmojisStickersUserPack />
    <SettingsContentEmojisStickersRoomPacks />
  </SettingsContentLayout>
</template>
