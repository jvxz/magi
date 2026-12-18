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
    title: 'General',
  },
  {
    icon: ICON__PERMISSION,
    key: 'permissions',
    title: 'Permissions',
  },
  {
    icon: ICON__EMOJI,
    key: 'emoji',
    title: 'Emojis & stickers',
  },
] as const satisfies SidebarLayoutGroupItem[]

export interface RoomSettingsDialogContext extends ReturnType<typeof useUnsavedChanges<RoomSettings>> {
  room: Ref<Room>
  permissions: ReturnType<typeof useRoomMemberPermissions>
  isSpace: ComputedRef<boolean>
  roomNoun: ComputedRef<'room' | 'space'>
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

const unsavedChanges = useUnsavedChanges(currentRoomSettings, mutateRoomSettings)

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
  roomNoun: computed(() => (isRoomSpace.value ? 'space' : 'room')),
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

        <Transition :name="unsavedChanges.isDirty.value ? 'flip-up' : 'flip-down'">
          <UDialogUnsavedChanges
            v-if="unsavedChanges.isDirty.value"
            ref="unsavedChanges"
            variant="raised"
            class="px-2 flex items-center justify-center"
          >
            <div class="flex w-full items-center justify-between">
              <div class="flex gap-2 items-center">
                <span class="text-sm font-medium ps-1">There are unsaved changes</span>
                <UTooltipRoot v-if="unsavedChanges.sourceHasChanges.value">
                  <UTooltipTrigger as-child>
                    <Icon :name="ICON__WARNING" class="text-warn" />
                  </UTooltipTrigger>

                  <UTooltipContent class="text-center w-xs">
                    <span>Confirming will override changes that were made while you were editing</span>
                  </UTooltipContent>
                </UTooltipRoot>
              </div>

              <div class="flex gap-2 items-center">
                <UButton :disabled="isChangingSettings" variant="ghost-raised" @click="unsavedChanges.resetChanges()">
                  Reset
                </UButton>
                <UButton :is-loading="isChangingSettings" variant="default" @click="attemptCommit">
                  <span>Confirm</span>
                </UButton>
              </div>
            </div>
          </UDialogUnsavedChanges>
        </Transition>
      </UDialogSidebarLayout>
    </UDialogContent>

    <UAlertDialogRoot v-slot="{ close }" v-model:open="roomEncryptionAlertOpen">
      <UAlertDialogContent>
        <UAlertDialogHeader>
          <UAlertDialogTitle> Room encryption </UAlertDialogTitle>
          <UAlertDialogDescription>
            You are attempting to enable encryption for this room. Once you enable it, you cannot disable it. Would you
            like to proceed?
          </UAlertDialogDescription>
        </UAlertDialogHeader>

        <UAlertDialogFooter>
          <UAlertDialogCancel> Cancel </UAlertDialogCancel>

          <UButton
            variant="danger"
            @click="
              () => {
                close()
                commit()
              }
            "
          >
            Proceed
          </UButton>
        </UAlertDialogFooter>
      </UAlertDialogContent>
    </UAlertDialogRoot>
  </UDialogRoot>
</template>
