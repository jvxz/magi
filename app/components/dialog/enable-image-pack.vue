<script lang="ts" setup>
const props = defineProps<GlobalDialogMap['enableImagePack']>()

const open = defineModel<boolean>('open')
const { client } = useMatrixClient()
const { editAccountData } = useClientActions()

const enable = () => {
  const content = getUserRoomImagePacks(client.value)
  const newContent = addUserRoomImagePacks(content, [
    {
      packIds: [props.pack.stateKey],
      roomId: props.pack.roomId,
    },
  ])

  editAccountData.mutate(
    { content: newContent, event: AccountDataEvent.PoniesEmoteRooms },
    { onSuccess: () => (open.value = false) },
  )
}
</script>

<template>
  <UAlertDialogRoot v-model:open="open" :prevent-close="editAccountData.isPending.value">
    <UAlertDialogContent>
      <UAlertDialogHeader>
        <UAlertDialogTitle>Enable "{{ props.pack.display_name ?? props.pack.id }}"</UAlertDialogTitle>
        <UAlertDialogDescription>
          Enabling this image pack will allow you to use it in select foreign rooms, adding it to your account data.
          Would you like to proceed?
        </UAlertDialogDescription>
      </UAlertDialogHeader>

      <UAlertDialogFooter>
        <UAlertDialogCancel :disabled="editAccountData.isPending.value" variant="ghost" @click="open = false">
          Cancel
        </UAlertDialogCancel>

        <UButton variant="default" :is-loading="editAccountData.isPending.value" @click="enable">
          <span>Enable pack</span>
        </UButton>
      </UAlertDialogFooter>
    </UAlertDialogContent>
  </UAlertDialogRoot>
</template>
