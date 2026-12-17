<script lang="ts" setup>
const { client } = useMatrixClient()
const settings = useSettings()
const { notifyError } = useNotifications()

const open = ref(false)
const { executeImmediate: resync, isLoading: isResyncing } = useAsyncState(
  async () => {
    try {
      await resetClientData(client.value)
    } catch (e) {
      if (isError(e)) throw e
      else throw new Error(String(e))
    } finally {
      reloadNuxtApp()
    }
  },
  undefined,
  {
    immediate: false,
    onError: e =>
      notifyError(clientErrors.RESYNC_FAILED({ cause: isError(e) ? e : undefined, why: resolveErrorReason(e) })),
  },
)
</script>

<template>
  <SettingsContentLayout>
    <USettingComposite
      :label="SETTINGS__ITEM_METADATA.advanced.resync.title"
      :description="SETTINGS__ITEM_METADATA.advanced.resync.description"
    >
      <UAlertDialogRoot v-model:open="open" :prevent-close="isResyncing">
        <UAlertDialogContent>
          <UAlertDialogHeader>
            <UAlertDialogTitle> {{ SETTINGS__ITEM_METADATA.advanced.resync.title }} </UAlertDialogTitle>
            <UAlertDescription>
              Re-syncing Magi does not log you out or invalidate your recovery key. Continuing will refresh the page
              when finished.
            </UAlertDescription>
          </UAlertDialogHeader>

          <UAlertDialogFooter>
            <UAlertDialogCancel> Cancel </UAlertDialogCancel>

            <UButton variant="danger" :is-loading="isResyncing" @click="resync">
              <span>Continue</span>
            </UButton>
          </UAlertDialogFooter>
        </UAlertDialogContent>

        <UAlertDialogTrigger variant="default" as-child>
          <UButton variant="danger">
            {{ SETTINGS__ITEM_METADATA.advanced.resync.title }}
          </UButton>
        </UAlertDialogTrigger>
      </UAlertDialogRoot>
    </USettingComposite>

    <USettingSwitch
      v-model:model-value="settings.advanced.developerMode"
      :label="SETTINGS__ITEM_METADATA.advanced.developerMode.title"
      :description="SETTINGS__ITEM_METADATA.advanced.developerMode.description"
    />
  </SettingsContentLayout>
</template>
