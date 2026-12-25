<script lang="ts">
import type { Room } from 'matrix-js-sdk'

import type { GlobalDialogMap } from '~/composables/use-global-dialog'

import { DialogRoomSettingsEmojisStickers, DialogRoomSettingsGeneral, DialogRoomSettingsPermissions } from '#components'

import type { SidebarLayoutGroupItem } from '../u/dialog/sidebar-layout-group-item.vue'

export type RoomSettingKey = (typeof roomSettingsTabs)[number]['key']
const roomSettingsTabs = [
  {
    icon: ICON__SETTINGS,
    key: 'general',
    get title() {
      return t('dialog.room_settings.tabs.general')
    },
  },
  {
    icon: ICON__PERMISSION,
    key: 'permissions',
    get title() {
      return t('dialog.room_settings.tabs.permissions')
    },
  },
  {
    icon: ICON__EMOJI,
    key: 'emoji',
    get title() {
      return t('dialog.room_settings.tabs.emoji')
    },
  },
] as const satisfies SidebarLayoutGroupItem[]

export interface RoomSettingsDialogContext extends ReturnType<typeof useUnsavedChanges<RoomSettings>> {
  room: Ref<Room>
  permissions: ReturnType<typeof useRoomMemberPermissions>
  isSpace: ComputedRef<boolean>
}

export const [injectRoomSettingsDialogContext, provideRoomSettingsDialogContext] =
  createContext<RoomSettingsDialogContext>('DialogRoomSettings')
</script>

<script lang="ts" setup>
const props = defineProps<GlobalDialogMap['roomSettings']>()

const roomSettingComponents = {
  emoji: DialogRoomSettingsEmojisStickers,
  general: DialogRoomSettingsGeneral,
  permissions: DialogRoomSettingsPermissions,
} as const satisfies Record<RoomSettingKey, Component>

const room = toRef(props, 'room')
const isRoomSpace = useRoomComputed(room, isSpace)

const selection = ref<RoomSettingKey>(roomSettingsTabs[0].key)
const selectionTitle = computed(() => {
  const selectedTab = roomSettingsTabs.find(tab => tab.key === selection.value)
  return selectedTab ? selectedTab.title : ''
})

const { self } = useSelf()
const permissions = useRoomMemberPermissions(room, () => self.value?.userId)

const { currentRoomSettings, setSettings } = useRoomSettings(room)
const { mutateAsync: mutateRoomSettings, isPending: isChangingSettings } = setSettings

const unsavedChanges = useUnsavedChanges(currentRoomSettings, mutateRoomSettings, s => ({
  ...s,
  imagePacks: s.imagePacks.filter(p => p.present),
}))

const roomEncryptionAlertOpen = ref(false)
const { notifyError } = useNotifications()
const commit = () =>
  unsavedChanges.commitChanges().catch(err =>
    notifyError(
      roomErrors.SAVE_SETTINGS_FAILED({
        cause: err,
        room: resolveRoomName(room.value),
        why: resolveErrorReason(err),
      }),
    ),
  )

const attemptCommit = () => {
  if (unsavedChanges.isEdited(s => s['m.room.encryption'])) {
    roomEncryptionAlertOpen.value = true
  } else commit()
}

provideRoomSettingsDialogContext({
  ...unsavedChanges,
  isSpace: isRoomSpace,
  permissions,
  room,
})

const roomName = useRoomComputed(room, resolveRoomName)

const unsavedChangesCard = useTemplateRef('unsavedChanges')
</script>

<template>
  <UDialogRoot
    @before-update:open="
      (_, details) =>
        (isChangingSettings || unsavedChanges.isDirty.value) && (details.cancel(), unsavedChangesCard?.animatePrevent())
    "
  >
    <UDialogContent size="md" class="p-0 of-clip">
      <UDialogSidebarLayout :get-title="() => selectionTitle">
        <template #sidebar>
          <div class="flex flex-col gap-2 size-full">
            <div class="p-1 flex gap-2 items-center">
              <MatrixRoomAvatar :room square image-size="small" class="rounded-sm size-1.5em" />
              <span class="text-lg font-medium">{{ roomName }}</span>
            </div>

            <UDialogSidebarLayoutGroup v-model:model-value="selection" :default-value="roomSettingsTabs[0].key">
              <UDialogSidebarLayoutGroupItem
                v-for="setting in roomSettingsTabs"
                :key="setting.key"
                :value="setting.key"
              >
                <Icon :name="setting.icon" />
                <span>{{ setting.title }}</span>
              </UDialogSidebarLayoutGroupItem>
            </UDialogSidebarLayoutGroup>
          </div>
        </template>

        <component :is="roomSettingComponents[selection]" v-if="selection" />

        <UDialogUnsavedChanges
          ref="unsavedChanges"
          variant="raised"
          :show="unsavedChanges.isDirty.value"
          :source-has-changes="unsavedChanges.sourceHasChanges.value"
          :is-loading="isChangingSettings"
          @reset="unsavedChanges.resetChanges()"
          @confirm="attemptCommit"
        />
      </UDialogSidebarLayout>
    </UDialogContent>

    <UAlertDialogRoot v-slot="{ close }" v-model:open="roomEncryptionAlertOpen">
      <UAlertDialogContent>
        <UAlertDialogHeader>
          <UAlertDialogTitle>{{ $t('dialog.room_settings.encryption.title') }}</UAlertDialogTitle>
          <UAlertDialogDescription>
            {{ $t('dialog.room_settings.encryption.confirm') }}
          </UAlertDialogDescription>
        </UAlertDialogHeader>

        <UAlertDialogFooter>
          <UAlertDialogCancel>{{ $t('common.cancel') }}</UAlertDialogCancel>

          <UButton
            variant="danger"
            @click="
              () => {
                close()
                commit()
              }
            "
          >
            {{ $t('common.proceed') }}
          </UButton>
        </UAlertDialogFooter>
      </UAlertDialogContent>
    </UAlertDialogRoot>
  </UDialogRoot>
</template>
