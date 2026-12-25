<script lang="ts" setup>
import { injectRoomSettingsDialogContext } from '../../room-settings.vue'

const { room, unsavedChanges, permissions, isEdited, isSpace } = injectRoomSettingsDialogContext()

const topic = computed({
  get: () => unsavedChanges.value['m.room.topic'].topic ?? '',
  set: (value: string) => {
    if (value.trim()) {
      unsavedChanges.value['m.room.topic'] = { topic: value }
    } else
      unsavedChanges.value['m.room.topic'] = {
        topic: '',
      }
  },
})

const name = computed({
  get: () => unsavedChanges.value['m.room.name'].name ?? '',
  set: (value: string) => (unsavedChanges.value['m.room.name'] = { name: value }),
})
const fallbackName = useRoomComputed(room, resolveRoomName)

const upload = async (...args: Parameters<GlobalDialogMap['editImage']['onAction']>) => {
  const [url, file] = args
  if (!url || !file) unsavedChanges.value['m.room.avatar'] = {}
  else unsavedChanges.value['m.room.avatar'] = { info: await toImageInfo(file), url }
}

const avatarUrl = useResolveImageUrl(() => unsavedChanges.value['m.room.avatar']?.url ?? undefined, {
  useAuthentication: true,
})
</script>

<template>
  <!-- avatar, name -->
  <div class="flex gap-4 items-center">
    <UEditImageButton
      :visible="permissions.canEditRoomAvatar.value"
      :can-delete="!!unsavedChanges['m.room.avatar']?.url"
      @action="upload"
    >
      <Img
        :src="avatarUrl"
        :alt="$t('dialog.room_settings.profile.avatar_alt', { room: resolveRoomName(room) })"
        image-size="medium"
        class="rounded-sm shrink-0 size-20"
        square
        :placeholder-key="room.roomId"
      />
    </UEditImageButton>

    <div class="flex shrink flex-col gap-1 h-full">
      <UEditableRoot
        v-if="permissions.canEditRoomName.value"
        v-slot="{ modelValue }"
        v-model:model-value="name"
        :placeholder="fallbackName"
        submit-mode="enter"
        class="shrink min-w-0"
      >
        <UEditableArea :trailing-icon="ICON__EDIT" class="*:(text-xl font-medium px-1 shrink -mx-1)">
          <UEditablePreview :class="!modelValue && 'decoration-muted-foreground'">
            <span class="truncate" :class="!modelValue && 'text-muted-foreground'">
              {{ modelValue || fallbackName }}
            </span>
            <Icon :name="ICON__EDIT" class="shrink-0 size-0.9em" />
          </UEditablePreview>
          <UEditableInput />
        </UEditableArea>
      </UEditableRoot>
      <p v-else class="text-xl font-medium" :class="!name && 'text-muted-foreground'">{{ name || fallbackName }}</p>

      <UClickToCopy as-child side="right">
        <UButton variant="ghost-inline" class="text-sm text-muted-foreground font-normal w-fit">
          {{ room.roomId }}
        </UButton>
      </UClickToCopy>
    </div>
  </div>

  <!-- topic -->
  <FormPrimitive :label="$t('common.topic')">
    <UChip :ui="{ root: 'w-full' }" :show="isEdited(s => s['m.room.topic'])">
      <UTextarea
        v-model:model-value="topic"
        class="bg-surface-raised max-h-36 min-h-10"
        :disabled="!permissions.canEditRoomTopic.value"
        :placeholder="
          isSpace
            ? $t('dialog.room_settings.profile.topic_placeholder.space')
            : $t('dialog.room_settings.profile.topic_placeholder.room')
        "
        resizable="y"
        :label="$t('common.topic')"
      />
    </UChip>
  </FormPrimitive>
</template>
