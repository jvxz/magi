<script lang="ts" setup>
const props = defineProps<GlobalDialogMap['enableImagePack']>()

const open = defineModel<boolean>('open')
const { client } = useMatrixClient()
const { editAccountData } = useClientActions()

const enable = async () => {
  const newContent = addUserRoomImagePacks(client.value, [
    {
      packIds: [props.pack.stateKey],
      roomId: props.pack.roomId,
    },
  ])

  await editAccountData.mutateAsync({ content: newContent, event: AccountDataEvent.PoniesEmoteRooms })
  open.value = false
}
</script>

<template>
  <UAlertDialogRoot :prevent-close="editAccountData.isPending.value" v-model:open="open">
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

        <UButton variant="default" @click="enable" :is-loading="editAccountData.isPending.value">
          <span>Enable pack</span>
        </UButton>
      </UAlertDialogFooter>
    </UAlertDialogContent>
  </UAlertDialogRoot>
</template>
