<script lang="ts" setup>
import { injectRoomSettingsDialogContext } from '../room-settings.vue'

const { isSpace, room, unsavedChanges, permissions } = injectRoomSettingsDialogContext()
const roomImagePacks = useRoomImagePacks(room)

const { t } = useI18n()
const description = computed(() =>
  isSpace.value ? t('dialog.image_pack.create_description.space') : t('dialog.image_pack.create_description.room'),
)

const name = ref('')

const isAdding = ref(false)
const { client } = useMatrixClient()
const { notifyError } = useNotifications()
const handleAdd = async () => {
  if (!name.value.trim() || !permissions.canEditImagePacks.value) return

  const trimmedName = name.value.trim()
  const stateKey = suffixWithNum(trimmedName, (sk: string) => roomImagePacks.value.some(p => p.stateKey === sk))

  isAdding.value = true
  try {
    await client.value.sendStateEvent(
      room.value.roomId,
      CustomEventType.PoniesRoomEmotes,
      {
        images: {},
        pack: {
          display_name: trimmedName,
        },
      },
      stateKey,
    )

    name.value = ''
  } catch (err) {
    notifyError(
      imagePackErrors.CREATION_FAILED({
        why: resolveErrorReason(err),
      }),
    )
  } finally {
    isAdding.value = false
  }
}
</script>
<template>
  <div class="flex flex-col gap-4">
    <USettingGroupRoot>
      <USettingGroupContent>
        <USettingGroupItem variant="raised">
          <USettingComposite :label="$t('dialog.image_pack.create_label')" :description>
            <div class="flex gap-2 items-center">
              <UInput
                v-model:model-value="name"
                :disabled="!permissions.canEditImagePacks.value"
                maxlength="100"
                variant="top"
                :placeholder="$t('dialog.image_pack.name_placeholder')"
                @keydown.enter="handleAdd"
              />
              <UButton
                :is-loading="isAdding"
                :disabled="!name.trim() || !permissions.canEditImagePacks.value"
                variant="default"
                @click="handleAdd"
              >
                <span>{{ $t('common.create') }}</span>
              </UButton>
            </div>
          </USettingComposite>
        </USettingGroupItem>
      </USettingGroupContent>
    </USettingGroupRoot>

    <USettingGroupRoot>
      <USettingGroupHeader>
        <USettingGroupTitle>{{ $t('dialog.image_pack.packs') }}</USettingGroupTitle>
      </USettingGroupHeader>

      <USettingGroupContent>
        <template v-for="(pack, idx) in unsavedChanges.imagePacks" :key="pack.id">
          <USettingGroupSeparator v-if="idx" />

          <USettingCompositeImagePacksItem
            variant="raised"
            :pack
            :links-enabled="false"
            :links-shown="false"
            :has-pack="pack.present"
            :togglable="permissions.canEditImagePacks.value"
            @remove-pack="pack.present = false"
            @add-pack="pack.present = true"
          />
        </template>
      </USettingGroupContent>
    </USettingGroupRoot>
  </div>
</template>
