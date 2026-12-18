<script lang="ts">
import type { EventHookOn } from '@vueuse/core'

import {
  SettingsContentAccessibility,
  SettingsContentAdvanced,
  SettingsContentAppearance,
  SettingsContentDevices,
  SettingsContentMessaging,
  SettingsContentEmojisStickers,
  SettingsContentGeneral,
} from '#components'

const settingComponentMap = {
  accessibility: SettingsContentAccessibility,
  advanced: SettingsContentAdvanced,
  appearance: SettingsContentAppearance,
  devices: SettingsContentDevices,
  'emojis-stickers': SettingsContentEmojisStickers,
  general: SettingsContentGeneral,
  messaging: SettingsContentMessaging,
} satisfies Record<SettingsCategory, Component>

export interface SettingsDialogContext {
  hasUnsavedChanges: Ref<boolean>
  isConfirming: Ref<boolean>
  tab: WritableComputedRef<SettingsCategory>
  onConfirm: EventHookOn
  onReset: EventHookOn
  animatePrevent: () => void
}

export const [injectSettingsDialogContext, provideSettingsDialogContext] =
  createContext<SettingsDialogContext>('SettingsDialog')
</script>

<script lang="ts" setup>
const { open, searchQuery } = useSettingsDialog()

const hasUnsavedChanges = ref(false)
const isConfirming = ref(false)
const unsavedChangesAlert = useTemplateRef('alert')

const dialogTab = ref(SETTINGS__DEFAULT_TAB)
const tab = computed({
  get: () => dialogTab.value,
  set: newTab => {
    if (hasUnsavedChanges.value) return unsavedChangesAlert.value?.animatePrevent()
    else dialogTab.value = newTab
  },
})

onUnmounted(() => {
  tab.value = SETTINGS__DEFAULT_TAB
  searchQuery.value = ''
})

const confirmHook = createEventHook()
const resetHook = createEventHook()

provideSettingsDialogContext({
  animatePrevent: () => unsavedChangesAlert.value?.animatePrevent(),
  hasUnsavedChanges,
  isConfirming,
  onConfirm: confirmHook.on,
  onReset: resetHook.on,
  tab,
})
</script>

<template>
  <UDialogRoot
    v-model:open="open"
    @before-update:open="
      (_, { cancel }) => {
        if (hasUnsavedChanges) {
          cancel()
          unsavedChangesAlert?.animatePrevent()
        }
      }
    "
  >
    <DialogPortal>
      <DialogOverlay :class="cn(overlayStyles)" />

      <UDialogContent
        class="p-0 border-0 rounded-none gap-4 grid size-full max-w-full of-clip"
        size="lg"
        @close-auto-focus.prevent
      >
        <UDialogSidebarLayout :get-title="key => SETTINGS__CATEGORY_METADATA[key as SettingsCategory].title">
          <template #sidebar>
            <SettingsDialogSidebar />
          </template>

          <div class="flex flex-1 flex-col size-full">
            <component :is="settingComponentMap[tab]" />
            <UDialogUnsavedChanges
              ref="alert"
              :show="hasUnsavedChanges"
              :is-loading="isConfirming"
              @confirm="() => confirmHook.trigger()"
              @reset="() => resetHook.trigger()"
            />
          </div>
        </UDialogSidebarLayout>
      </UDialogContent>
    </DialogPortal>
  </UDialogRoot>
</template>
