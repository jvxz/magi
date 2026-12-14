<script lang="ts" setup>
export interface EditablePackImage extends PackImage {
  name: string
  present: boolean
}

const props = defineProps<GlobalDialogMap['viewImagePack']>()
const open = defineModel<boolean>('open')
const searchQuery = ref('')

const livePack = useLiveImagePack(() => props.pack)
const pack = shallowRef(livePack.value ?? props.pack)
watchImmediate(livePack, (curr, prev) => {
  if (!curr && prev) return (pack.value = prev)
  if (!curr) return
  return (pack.value = curr)
})

const packName = computed(() => resolveImagePackName(pack.value))

const roomActions = useRoomActions(() => (props.pack.type === 'room' ? props.pack.roomId : undefined))
const clientActions = useClientActions()
const editPackFn = async (pack: ImagePack) =>
  props.pack.type === 'room'
    ? roomActions.editImagePack.mutate(pack as RoomImagePack)
    : clientActions.editAccountData.mutate({
        content: toImagePackContent(pack),
        event: AccountDataEvent.PoniesUserEmotes,
      })

const isPackEditing = computed(
  () => roomActions.editImagePack.isPending.value || clientActions.editAccountData.isPending.value,
)

const editablePack = computed(() => ({
  ...pack.value,
  images: mapValues(pack.value.images, (i, name) => ({
    ...i,
    name,
    present: true,
  })),
}))
const toPack = (edited: typeof editablePack.value): ImagePack => ({
  ...edited,
  images: Object.fromEntries(
    Object.values(edited.images)
      .filter(i => i.present)
      .map(i => [i.name, pick(i, ['body', 'info', 'url'])]),
  ),
})
const { unsavedChanges, isDirty, resetChanges, sourceHasChanges, commitChanges } = useUnsavedChanges(
  editablePack,
  draft => editPackFn(toPack(draft)),
  toPack,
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
</script>

<template>
  <UDialogRoot
    v-model:open="open"
    :prevent-close="isDirty"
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
          <span class="pe-1">{{ resolveImagePackName(pack) }}</span>
          <UTooltipIconRoot
            v-if="isPackUsableAs(pack, 'emoticon')"
            class="text-base text-muted-foreground"
            name="imagePackEmoji"
          />
          <UTooltipIconRoot
            v-if="isPackUsableAs(pack, 'sticker')"
            class="text-base text-muted-foreground"
            name="imagePackSticker"
          />
        </UDialogTitle>

        <div class="pe-9 flex gap-4 max-h-1lh items-center">
          <UDialogDescription class="tabular-nums">
            {{ resolveImagePackLength(pack) }}
            {{ handlePlural(resolveImagePackLength(pack), 'images', 'image') }}
          </UDialogDescription>

          <UButton size="sm">
            <Icon :name="ICON__ADD_IMAGE" />
            <span>Add images</span>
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
      <DialogViewImagePackList :search-query v-model:images="unsavedChanges.images" />

      <UDialogUnsavedChanges
        ref="unsavedChanges"
        :is-loading="isPackEditing"
        :show="isDirty"
        :source-has-changes
        @reset="resetChanges"
        @confirm="commitChanges"
      />
    </UDialogContent>
  </UDialogRoot>
</template>
