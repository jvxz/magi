<script lang="ts" setup>
import type { DistributiveOmit } from 'es-toolkit/types'

export type EditableImagePack = Prettify<
  DistributiveOmit<ImagePack, 'images'> & {
    images: Record<string, EditablePackImage>
  }
>

export interface EditablePackImage extends PackImage {
  name: string
  present: boolean
  // presence indicates that the image needs to be uploaded first
  file?: File
}

const props = defineProps<GlobalDialogMap['viewImagePack']>()
const open = defineModel<boolean>('open')
const searchQuery = ref('')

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

const toPack = (edited: EditableImagePack): ImagePack => ({
  ...edited,
  images: Object.fromEntries(
    Object.values(edited.images)
      .filter(i => i.present)
      .map(i => [i.name, pick(i, ['body', 'info', 'url'])]),
  ),
})

const editablePack = computed<EditableImagePack>(() => ({
  ...pack.value,
  images: mapValues(pack.value.images, (i, name) => ({
    ...i,
    name,
    present: true,
  })),
}))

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

const roomActions = useRoomActions(() => (props.pack.type === 'room' ? props.pack.roomId : undefined))
const clientActions = useClientActions()
const { upload } = useUploadQueue()
async function editPackFn(pack: EditableImagePack) {
  for (const [key, image] of objectEntries(pack.images)) {
    if (!image.file || !(image.file instanceof File)) continue

    const { promise } = upload({
      file: image.file,
      type: image.file.type,
    })

    const res = await promise
    assert(res, 'failed to get response when uploading pack image')

    const formattedImage = {
      file: undefined,
      info: await toImageInfo(image.file, { blurhash: false }),
      url: res.content_uri,
    }

    Object.assign(image, formattedImage)

    const draftImage = unsavedChanges.value.images[key]
    if (draftImage?.file) Object.assign(draftImage, formattedImage)
  }

  const formattedPack = toPack(pack)

  return props.pack.type === 'room'
    ? roomActions.editImagePack.mutate(formattedPack as RoomImagePack)
    : clientActions.editAccountData.mutate(AccountDataEvent.PoniesUserEmotes, toImagePackContent(formattedPack))
}

const isPackEditing = computed(
  () => roomActions.editImagePack.isPending.value || clientActions.editAccountData.isPending.value,
)

const { notify } = useNotifications()
whenever(
  () => open.value && !livePack.value,
  () => {
    open.value = false
    notify(
      'error',
      {
        payload: {
          description: `Image pack "${packName.value}" was deleted while you were viewing it`,
          title: `"${packName.value}" deleted`,
        },
      },
      { variant: 'danger' },
    )
  },
)

const unsavedChangesAlert = useTemplateRef('unsavedChanges')

const isAddingImages = ref(false)
const {
  files,
  open: openFileDialog,
  onChange,
  onCancel,
} = useFileDialog({
  accept: Object.keys(MATRIX__ALLOWED_AVATAR_FILE_TYPES.accept).join(','),
  multiple: true,
})
const handleAddImages = async () => {
  isAddingImages.value = true
  openFileDialog()

  try {
    await new Promise((res, rej) => {
      onChange(res)
      onCancel(rej)
    })

    if (!files.value) return
    for (const file of files.value) {
      const { images } = unsavedChanges.value
      const takenNames = new Set(Object.entries(images).flatMap(([key, image]) => [key, image.name]))
      const baseName = sanitizePackImageName(file.name)

      let name = baseName
      for (let i = 1; takenNames.has(name); i++) name = `${baseName}_${i}`

      images[name] = {
        file,
        info: {},
        name,
        present: true,
        url: URL.createObjectURL(file),
      }
    }
  } finally {
    isAddingImages.value = false
  }
}

const usableAsString = computed(() => {
  if (isPackUsableAs(unsavedChanges.value, 'emoticon') && isPackUsableAs(unsavedChanges.value, 'sticker'))
    return 'Emoji & sticker'
  else if (isPackUsableAs(unsavedChanges.value, 'emoticon') && !isPackUsableAs(unsavedChanges.value, 'sticker'))
    return 'Emoji'
  else return 'Sticker'
})

const usableAs = computed({
  get: () =>
    unsavedChanges.value.usage ? (!unsavedChanges.value.usage.length ? null : unsavedChanges.value.usage) : null,
  set: (usage: ImagePackUsage | null) => {
    if (usage === null) delete unsavedChanges.value.usage
    else unsavedChanges.value.usage = [usage]
  },
})

const handleAvatarEdit: GlobalDialogMap['editImage']['onAction'] = url => {
  if (url) return (unsavedChanges.value.avatar_url = url)
  if (isNull(url)) return delete unsavedChanges.value.avatar_url
}
</script>

<template>
  <UDialogRoot
    v-model:open="open"
    :prevent-close="isDirty || isAddingImages || isCommitting"
    @before-update:open="
      (_, details) => {
        if (details.event && isElementEditable(details.event.target as Element)) return details.cancel()
        if (isDirty) unsavedChangesAlert?.animatePrevent()
      }
    "
  >
    <UDialogContent size="sm" class="p-0 gap-0">
      <!-- header -->
      <UDialogHeader variant="bordered" class="mb-0 p-5 px-5 flex-row justify-between">
        <UDialogTitle class="flex gap-1 items-center">
          <UEditImageButton
            @action="handleAvatarEdit"
            :can-delete="!!pack.avatar_url"
            class="me-1.5 rounded-sm shrink-0 size-1.75lh -my-4 -ms-1.5"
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

          <UEditableRoot
            v-if="canEditImagePack"
            v-model:model-value="packName"
            class="pe-1 flex max-h-1lh items-center justify-center"
          >
            <UEditableArea>
              <UEditablePreview class="text-lg w-full" />
              <UEditableInput class="text-lg font-normal w-full truncate" placeholder="Enter name..." />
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
                  <USelectItemText>Emoji</USelectItemText>
                </USelectItem>
                <USelectItem value="sticker">
                  <USelectItemText>Sticker</USelectItemText>
                </USelectItem>
                <USelectItem :value="null">
                  <USelectItemText>Emoji & sticker</USelectItemText>
                </USelectItem>
              </USelectContent>
            </USelectRoot>
          </div>
        </UDialogTitle>

        <div class="pe-9 flex shrink-0 gap-4 max-h-1lh items-center">
          <UDialogDescription class="tabular-nums">
            {{ resolveImagePackLength(pack) }}
            {{ handlePlural(resolveImagePackLength(pack), 'images', 'image') }}
          </UDialogDescription>

          <UButton :disabled="!canEditImagePack" :is-loading="isAddingImages" size="sm" @click="handleAddImages">
            <div class="flex gap-2 items-center">
              <Icon :name="ICON__ADD_IMAGE" />
              <span>Add images</span>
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

          <UInputGroupField v-model:model-value="searchQuery" placeholder="Search images" />
        </UInputGroupRoot>
      </div>

      <!-- image list -->
      <DialogViewImagePackList v-model:images="unsavedChanges.images" :search-query />

      <UDialogUnsavedChanges
        ref="unsavedChanges"
        :is-loading="isPackEditing || isCommitting"
        :show="isDirty"
        :source-has-changes
        @reset="resetChanges"
        @confirm="commitChanges"
      />
    </UDialogContent>
  </UDialogRoot>
</template>
