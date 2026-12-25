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

  if (err) return notifyError(imagePackErrors.CREATION_FAILED({ why: resolveErrorReason(err) }))

  const userPack = getUserImagePack(client.value)
  assert(userPack, 'user pack was undefined after successful account data mutation')

  openDialog('viewImagePack', { pack: userPack })
}
</script>

<template>
  <USettingGroupRoot>
    <USettingGroupHeader class="flex-row max-h-1lh items-center justify-between">
      <USettingGroupTitle>{{ $t('settings.image_packs.user') }}</USettingGroupTitle>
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
          <USettingComposite variant="raised" :description="$t('settings.image_packs.user_description')">
            <UButton :is-loading="editAccountData.isPending.value" variant="default" @click="handleSetup">
              <div class="flex gap-2 items-center">
                <span>{{ $t('settings.image_packs.set_up') }}</span>
                <Icon :name="ICON__GO" />
              </div>
            </UButton>
          </USettingComposite>
        </USettingGroupItem>
      </UCardGroupRoot>
    </USettingGroupContent>
  </USettingGroupRoot>
</template>
