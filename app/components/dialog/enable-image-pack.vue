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

  editAccountData.mutate(AccountDataEvent.PoniesEmoteRooms, newContent, { onSuccess: () => (open.value = false) })
}
</script>

<template>
  <UAlertDialogRoot v-model:open="open" :prevent-close="editAccountData.isPending.value">
    <UAlertDialogContent>
      <UAlertDialogHeader>
        <UAlertDialogTitle>{{
          $t('dialog.image_pack.enable_title', { name: props.pack.display_name ?? props.pack.id })
        }}</UAlertDialogTitle>
        <UAlertDialogDescription>
          {{ $t('dialog.image_pack.enable_description') }}
        </UAlertDialogDescription>
      </UAlertDialogHeader>

      <UAlertDialogFooter>
        <UAlertDialogCancel :disabled="editAccountData.isPending.value" variant="ghost" @click="open = false">
          {{ $t('common.cancel') }}
        </UAlertDialogCancel>

        <UButton variant="default" :is-loading="editAccountData.isPending.value" @click="enable">
          <span>{{ $t('dialog.image_pack.enable') }}</span>
        </UButton>
      </UAlertDialogFooter>
    </UAlertDialogContent>
  </UAlertDialogRoot>
</template>
