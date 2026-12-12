<script lang="ts" setup>
import { useFilter } from 'reka-ui'

const props = defineProps<GlobalDialogMap['viewImagePack']>()
const open = defineModel<boolean>('open')

const livePack = useLiveImagePack(() => props.pack)
const pack = shallowRef(livePack.value ?? props.pack)
watchImmediate(livePack, (curr, prev) => {
  if (!curr && prev) return (pack.value = prev)
  if (!curr) return
  return (pack.value = curr)
})

const scrollEl = useTemplateRef('scrollEl')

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

const searchQuery = ref('')
const { contains } = useFilter({ sensitivity: 'base' })
const visibleImages = computed(() => {
  const query = searchQuery.value.trim()

  return objectEntries(unsavedChanges.value.images).filter(
    ([shortcode, image]) => contains(shortcode, query) || contains(image.name, query),
  )
})

const unsavedChangesAlert = useTemplateRef('unsavedChanges')
</script>

<template>
  <UDialogRoot
    v-model:open="open"
    :prevent-close="isDirty"
    @before-update:open="
      () => {
        if (isDirty) unsavedChangesAlert?.animatePrevent()
      }
    "
  >
    <UDialogContent size="sm" class="p-0 gap-0">
      <!-- header -->
      <UDialogHeader variant="bordered" class="p-5 px-5 mb-0 flex-row justify-between">
        <UDialogTitle class="flex items-center gap-1">
          <span class="pe-1">{{ resolveImagePackName(pack) }}</span>
          <UTooltipIconRoot
            v-if="isPackUsableAs(pack, 'emoticon')"
            class="text-muted-foreground text-base"
            name="imagePackEmoji"
          />
          <UTooltipIconRoot
            v-if="isPackUsableAs(pack, 'sticker')"
            class="text-muted-foreground text-base"
            name="imagePackSticker"
          />
        </UDialogTitle>
        <div class="flex items-center gap-4 max-h-1lh pe-9">
          <UDialogDescription class="tabular-nums">
            {{ resolveImagePackLength(pack) }}
            {{ handlePlural(resolveImagePackLength(pack), 'images', 'image') }}
          </UDialogDescription>

          <UButton class="" size="sm"> Add images </UButton>
        </div>
      </UDialogHeader>

      <!-- search + sort -->
      <div class="w-full shrink-0 p-2 flex items-center gap-2">
        <UInputGroupRoot variant="raised" class="shrink">
          <UInputGroupAddon>
            <Icon :name="ICON__SEARCH" />
          </UInputGroupAddon>

          <UInputGroupField v-model:model-value="searchQuery" placeholder="Search images" />
        </UInputGroupRoot>
      </div>

      <!-- image list -->
      <div class="overflow-y-auto" ref="scrollEl">
        <div class="px-5 pt-2 pb-20">
          <VirtualList
            :items="visibleImages"
            :estimate-size="() => 32"
            :gap="12"
            :get-item-key="([_, e]) => e.url"
            :scroll-el="scrollEl"
            v-slot="{ item: [shortcode, packImage] }"
          >
            <div class="hover:bg-hover rounded p-1.5 -m-1.5 flex items-center gap-2">
              <UImageZoom :payload="{ type: 'image', url: packImage.url, alt: packImage.name }">
                <MatrixAvatar
                  square
                  class="rounded-sm size-8"
                  :class="!packImage.present && 'opacity-50'"
                  image-size="small"
                  :src="packImage.url"
                  :alt="packImage.name"
                />
              </UImageZoom>

              <UEditableRoot
                v-if="packImage.present"
                v-model:model-value="unsavedChanges.images[shortcode]!.name"
                :default-value="packImage.name"
              >
                <UEditableArea hide-icons-when-active :trailing-icon="ICON__EDIT">
                  <UEditableInput class="ps-1.25" />
                  <UEditablePreview />
                </UEditableArea>
              </UEditableRoot>
              <p v-else class="ps-1.5 line-through" :class="!packImage.present && 'opacity-50'">{{ shortcode }}</p>

              <div class="grow" />

              <div class="pe-0.5">
                <UButton
                  @click="
                    () => (unsavedChanges.images[shortcode]!.present = !unsavedChanges.images[shortcode]!.present)
                  "
                  size="icon-sm"
                  :variant="packImage.present ? 'danger' : 'ghost-raised'"
                >
                  <Icon :name="packImage.present ? ICON__DELETE : ICON__UNDO" />
                </UButton>
              </div>
            </div>
          </VirtualList>
        </div>
      </div>

      <UDialogUnsavedChanges
        ref="unsavedChanges"
        :is-loading="isPackEditing"
        @reset="resetChanges"
        @confirm="commitChanges"
        :show="isDirty"
        :source-has-changes
      />
    </UDialogContent>
  </UDialogRoot>
</template>
