<script lang="ts">
import { injectSettingsDialogContext } from '../dialog.vue'

export interface SettingsContentMessagingContext {
  unsavedChanges: ReturnType<typeof useUnsavedChanges<Settings['messaging']>>
}

export const [injectSettingsContentMessagingContext, provideSettingsContentMessagingContext] =
  createContext<SettingsContentMessagingContext>('SettingsContentMessaging')
</script>

<script lang="ts" setup>
const { hasUnsavedChanges, isConfirming, onConfirm, onReset } = injectSettingsDialogContext()
const settings = useSettings()

const unsavedChanges = useUnsavedChanges(
  toRef(() => settings.value.messaging),
  newSettings => (settings.value.messaging = newSettings),
)

onConfirm(() => unsavedChanges.commitChanges())
onReset(() => unsavedChanges.resetChanges())

syncRef(unsavedChanges.isDirty, hasUnsavedChanges, { direction: 'ltr' })
syncRef(unsavedChanges.isCommitting, isConfirming, { direction: 'ltr' })

provideSettingsContentMessagingContext({ unsavedChanges })
</script>

<template>
  <SettingsContentLayout>
    <USettingSwitch
      variant="raised"
      v-model:model-value="unsavedChanges.unsavedChanges.value.typingEvents"
      :label="SETTINGS__ITEM_METADATA.messaging.typingEvents.title"
      :description="SETTINGS__ITEM_METADATA.messaging.typingEvents.description"
    />

    <USeparator />

    <SettingsContentMessagingVisibleEventTypes />
  </SettingsContentLayout>
</template>
