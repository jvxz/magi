<script lang="ts" setup>
import { injectSettingsDialogContext } from '../../dialog.vue'

const { userEmotes } = useUserImagePacks()
const { client } = useMatrixClient()
const { openDialog } = useGlobalDialog()
const { hasUnsavedChanges } = injectSettingsDialogContext()

const { editAccountData } = useClientActions()
const { self } = useSelf()
const { notifyError } = useNotifications()
const handleSetup = async () => {
  const [err] = await attemptAsync(() =>
    editAccountData.mutateAsync(AccountDataEvent.PoniesUserEmotes, {
      images: {},
      pack: { display_name: resolveUserName(self.value!) },
    }),
  )

  if (err)
    return notifyError({ message: 'Failed to set up empty user image pack', name: 'Setup failed' }, 'Setup failed')

  const userPack = getUserImagePack(client.value)
  assert(userPack, 'user pack was undefined after successful account data mutation')

  openDialog('viewImagePack', { pack: userPack })
}
</script>

<template>
  <USettingGroupRoot>
    <USettingGroupHeader class="flex-row max-h-1lh items-center justify-between">
      <USettingGroupTitle>User pack</USettingGroupTitle>
    </USettingGroupHeader>

    <USettingGroupContent as-child>
      <UCardGroupRoot>
        <USettingCompositeImagePacksItem
          v-if="userEmotes"
          :togglable="false"
          :pack="userEmotes"
          :has-pack="true"
          :links-enabled="hasUnsavedChanges"
        />

        <USettingGroupItem v-else variant="raised">
          <USettingComposite
            variant="raised"
            description="A user pack is an image pack scoped to your account. Only you can manage it and use the images in it."
          >
            <UButton :is-loading="editAccountData.isPending.value" variant="default" @click="handleSetup">
              <div class="flex gap-2 items-center">
                <span>Set up</span>
                <Icon :name="ICON__GO" />
              </div>
            </UButton>
          </USettingComposite>
        </USettingGroupItem>
      </UCardGroupRoot>
    </USettingGroupContent>
  </USettingGroupRoot>
</template>
