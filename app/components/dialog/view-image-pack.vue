<script lang="ts" setup>
import type { UseDropZoneReturn } from '@vueuse/core'
import type { UnwrapNestedRefs } from 'vue'

const props = defineProps<GlobalDialogMap['viewImagePack']>()
const open = defineModel<boolean>('open')
const searchQuery = ref('')
const { t } = useI18n()

const { self } = useSelf()
const roomPerms = useRoomMemberPermissions(
  () => (props.pack.type === 'room' ? props.pack.roomId : undefined),
  () => self.value?.userId,
)
const canEditImagePack = computed(() => (props.pack.type === 'room' ? roomPerms.canEditImagePacks.value : true))

const livePack = useLiveImagePack(() => props.pack)
const pack = shallowRef(livePack.value ?? props.pack)
watchImmediate(livePack, (curr, prev) => {
  if (!curr && prev) return (pack.value = prev)
  if (!curr) return
  return (pack.value = curr)
})

const toPack = (edited: EditableImagePack) => ({
  ...edited,
  images: Object.fromEntries(
    Object.values(edited.images)
      .filter(i => i.present)
      .map(i => [i.name, omit(i, ['file', 'present', 'name'])]),
  ),
})

const editablePack = computed<EditableImagePack>(() => toEditableImagePack(pack.value))

const { unsavedChanges, isDirty, resetChanges, sourceHasChanges, commitChanges, isCommitting } = useUnsavedChanges(
  editablePack,
  draft => editPackFn(draft),
  toPack,
)

const packName = computed({
  get: () => resolveImagePackName(unsavedChanges.value),
  set: (name: string) => {
    if (name.trim()) unsavedChanges.value.display_name = name
  },
})

const objectUrls = new Set<string>()
const revokeObjectUrls = () => {
  for (const url of objectUrls) URL.revokeObjectURL(url)
  objectUrls.clear()
}
onScopeDispose(revokeObjectUrls)

const handleReset = () => {
  revokeObjectUrls()
  resetChanges()
}

const roomActions = useRoomActions(() => (props.pack.type === 'room' ? props.pack.roomId : undefined))
const clientActions = useClientActions()
const { upload, uploads } = useUploadQueue()
async function editPackFn(pack: EditableImagePack) {
  for (const [key, image] of objectEntries(pack.images)) {
    if (!image.present || !(image.file instanceof File)) continue

    const { promise } = upload({
      file: image.file,
      id: image.name,
      type: image.file.type,
    })

    const res = await promise
    assert(res, 'failed to get response when uploading pack image')

    const formattedImage = {
      file: undefined,
      info: await toImageInfo(image.file, { blurhash: false }),
      url: res.content_uri,
    }

    if (objectUrls.delete(image.url)) URL.revokeObjectURL(image.url)
    Object.assign(image, formattedImage)

    const draftImage = unsavedChanges.value.images[key]
    if (draftImage?.file) Object.assign(draftImage, formattedImage)
  }

  const formattedPack = toPack(pack)

  return props.pack.type === 'room'
    ? roomActions.editImagePack.mutateAsync(formattedPack as RoomImagePack)
    : clientActions.editAccountData.mutateAsync(AccountDataEvent.PoniesUserEmotes, toImagePackContent(formattedPack))
}

const isPackEditing = computed(
  () => roomActions.editImagePack.isPending.value || clientActions.editAccountData.isPending.value,
)

const { notifyError } = useNotifications()
whenever(
  () => open.value && !livePack.value,
  () => {
    open.value = false
    notifyError(
      imagePackErrors.DELETED_WHILE_VIEWING({
        packName: packName.value,
      }),
    )
  },
)

const unsavedChangesAlert = useTemplateRef('unsavedChanges')

const isAddingImages = ref(false)
const { partition } = useFileFilter({ accept: 'image' })
const handleAddImages = async (files: FileList | File[]) => {
  isAddingImages.value = true
  const { valid: validFiles, alertInvalid, alertTooLarge } = await partition(files)
  alertInvalid()
  alertTooLarge()

  try {
    for (const file of validFiles) {
      const { images } = unsavedChanges.value
      const takenNames = new Set(Object.entries(images).flatMap(([key, image]) => [key, image.name]))
      const baseName = sanitizePackImageName(file.name)

      const name = suffixWithNum(baseName, n => takenNames.has(n), '_', 100)

      images[name] = {
        file,
        info: {},
        name,
        present: true,
        url: URL.createObjectURL(file),
      }
      objectUrls.add(images[name].url)
    }
  } finally {
    isAddingImages.value = false
  }
}

const isPickingImages = ref(false)
const { open: openFileDialog } = useFilePicker({ accept: 'image', useMaxSize: true })
const handlePickImages = async () => {
  isPickingImages.value = true
  try {
    const selected = await openFileDialog()
    if (selected) handleAddImages(selected)
  } finally {
    isPickingImages.value = false
  }
}

const usableAsString = computed(() => {
  if (isPackUsableAs(unsavedChanges.value, 'emoticon') && isPackUsableAs(unsavedChanges.value, 'sticker'))
    return t('dialog.image_pack.usage.both')
  else if (isPackUsableAs(unsavedChanges.value, 'emoticon') && !isPackUsableAs(unsavedChanges.value, 'sticker'))
    return t('dialog.image_pack.usage.emoticon')
  else return t('dialog.image_pack.usage.sticker')
})

const usableAs = computed({
  get: () => (unsavedChanges.value.usage?.length === 1 ? unsavedChanges.value.usage[0]! : null),
  set: (usage: ImagePackUsage | null) => {
    if (usage === null) delete unsavedChanges.value.usage
    else unsavedChanges.value.usage = [usage]
  },
})

const handleAvatarEdit: GlobalDialogMap['editImage']['onAction'] = url => {
  if (url) return (unsavedChanges.value.avatar_url = url)
  if (isNull(url)) return delete unsavedChanges.value.avatar_url
}

const dropzoneEl = useTemplateRef<UnwrapNestedRefs<UseDropZoneReturn>>('dropzone')
</script>

<template>
  <UDialogRoot
    v-model:open="open"
    :prevent-close="isDirty || isAddingImages || isCommitting || isPickingImages || dropzoneEl?.isOverDropZone"
    @before-update:open="
      (_, details) => {
        if (details.event && isElementEditable(details.event.target as Element)) return details.cancel()
        if (isDirty) unsavedChangesAlert?.animatePrevent()
      }
    "
  >
    <UDialogContent size="sm" class="p-0 border-0 flex gap-0">
      <UDropZone
        ref="dropzone"
        :disabled="!canEditImagePack"
        :multiple="true"
        @drop="
          e => {
            if (e) handleAddImages(e)
          }
        "
      >
        <div :class="cn(dialogStyles({ size: 'sm' }), 'border p-0 gap-0')">
          <!-- header -->
          <UDialogHeader variant="bordered" class="mb-0 p-5 px-5 flex-row justify-between">
            <UDialogTitle class="flex gap-1 items-center">
              <div class="me-1.5 rounded-sm shrink-0 size-1.75lh of-clip -my-4 -ms-1.5">
                <UEditImageButton
                  :visible="canEditImagePack"
                  :can-delete="!!unsavedChanges.avatar_url"
                  @action="handleAvatarEdit"
                >
                  <MatrixAvatar
                    :placeholder-key="pack.id"
                    placeholder-variant="empty-strong"
                    square
                    class="size-full"
                    :src="resolveImagePackAvatar(unsavedChanges)"
                    :alt="packName"
                  />
                </UEditImageButton>
              </div>

              <UEditableRoot
                v-if="canEditImagePack"
                v-model:model-value="packName"
                :disabled="isCommitting"
                class="pe-1 flex max-h-1lh items-center justify-center"
              >
                <UEditableArea>
                  <UEditablePreview class="text-lg w-full" />
                  <UEditableInput
                    class="text-lg font-normal w-full truncate"
                    :placeholder="$t('dialog.image_pack.enter_name')"
                  />
                </UEditableArea>
              </UEditableRoot>
              <p v-else class="text-lg truncate">{{ packName }}</p>

              <div v-if="canEditImagePack" class="pe-3 flex shrink-0 max-h-1lh items-center justify-center">
                <USelectRoot v-model:model-value="usableAs">
                  <USelectTrigger size="sm">
                    {{ usableAsString }}
                  </USelectTrigger>

                  <USelectContent>
                    <USelectItem value="emoticon">
                      <USelectItemText>{{ $t('dialog.image_pack.usage.emoticon') }}</USelectItemText>
                    </USelectItem>
                    <USelectItem value="sticker">
                      <USelectItemText>{{ $t('dialog.image_pack.usage.sticker') }}</USelectItemText>
                    </USelectItem>
                    <USelectItem :value="null">
                      <USelectItemText>{{ $t('dialog.image_pack.usage.both') }}</USelectItemText>
                    </USelectItem>
                  </USelectContent>
                </USelectRoot>
              </div>
            </UDialogTitle>

            <div class="pe-9 flex shrink-0 gap-4 max-h-1lh items-center">
              <UDialogDescription class="tabular-nums">
                {{ $t('common.image_count', resolveImagePackLength(pack)) }}
              </UDialogDescription>

              <UButton
                :disabled="!canEditImagePack"
                :is-loading="isAddingImages || isPickingImages"
                size="sm"
                @click="handlePickImages"
              >
                <div class="flex gap-2 items-center">
                  <Icon :name="ICON__ADD_IMAGE" />
                  <span>{{ $t('dialog.image_pack.add_images') }}</span>
                </div>
              </UButton>
            </div>
          </UDialogHeader>

          <!-- search + sort -->
          <div class="p-2 flex shrink-0 gap-2 w-full items-center">
            <UInputGroupRoot variant="raised" class="shrink">
              <UInputGroupAddon>
                <Icon :name="ICON__SEARCH" />
              </UInputGroupAddon>

              <UInputGroupField
                v-model:model-value="searchQuery"
                :placeholder="$t('dialog.image_pack.search_images')"
              />
            </UInputGroupRoot>
          </div>

          <!-- image list -->
          <DialogViewImagePackList
            v-model:images="unsavedChanges.images"
            :is-committing
            :uploads
            :search-query
            :can-edit="canEditImagePack"
          />

          <UDialogUnsavedChanges
            ref="unsavedChanges"
            :is-loading="isPackEditing || isCommitting"
            :show="isDirty"
            :source-has-changes
            @reset="handleReset"
            @confirm="commitChanges"
          />
        </div>
      </UDropZone>
    </UDialogContent>
  </UDialogRoot>
</template>
