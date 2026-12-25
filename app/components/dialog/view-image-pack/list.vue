<script lang="ts" setup>
import { useFilter } from 'reka-ui'

const { searchQuery } = defineProps<{
  searchQuery: string
  canEdit: boolean
  uploads: Map<string, globalThis.QueuedUpload>
  isCommitting: boolean
}>()

const images = defineModel<Record<string, EditablePackImage>>('images', { required: true })

const scrollEl = useTemplateRef('scrollEl')

const { t } = useI18n()

const { contains } = useFilter({ sensitivity: 'base' })
const visibleImages = computed(() => {
  const query = searchQuery.trim()

  return objectEntries(images.value).filter(
    ([shortcode, image]) => contains(shortcode, query) || contains(image.name, query),
  )
})

const draft = ref<{ shortcode: string; name: string }>()
const getNameError = (shortcode: string, value: string) => {
  const name = value.trim()

  if (name.length > 100) return t('dialog.image_pack.name_error.too_long')
  if (!name.length) return t('dialog.image_pack.name_error.empty')
  if (!REGEX__IMAGE_PACK_SHORTCODE.test(name)) return t('dialog.image_pack.name_error.invalid')
  if (objectEntries(images.value).some(([key, image]) => key !== shortcode && image.name === name))
    return t('dialog.image_pack.name_error.taken', { name })
}

const handleRemove = (shortcode: string, image: EditablePackImage) => {
  if (image.file) delete images.value[shortcode]
  else images.value[shortcode]!.present = !images.value[shortcode]!.present
}
</script>

<template>
  <div ref="scrollEl" class="overflow-y-auto">
    <div class="px-5 pb-20 pt-2">
      <VirtualList
        v-slot="{ item: [shortcode, packImage] }"
        :items="visibleImages"
        :estimate-size="() => 32"
        :gap="12"
        :get-item-key="([shortcode]) => shortcode"
        :scroll-el="scrollEl"
      >
        <div class="p-1.5 rounded flex gap-2 items-center -m-1.5 hover:bg-hover">
          <UImageZoom
            v-if="!packImage.file"
            class="shrink-0"
            :payload="{ type: 'image', url: packImage.url, alt: packImage.name }"
          >
            <MatrixAvatar
              square
              class="rounded-sm size-8"
              :class="!packImage.present && 'opacity-50'"
              image-size="small"
              :src="packImage.url"
              :alt="packImage.name"
            />
          </UImageZoom>

          <!-- not uploaded yet. image dialog doesn't accept object urls -->
          <Img
            v-else
            :src="packImage.url"
            :alt="packImage.name"
            class="rounded-sm shrink-0 size-8"
            :class="!packImage.present && 'opacity-50'"
          />

          <div v-if="packImage.present && !uploads.has(packImage.name)" class="flex gap-2 min-w-0 items-center">
            <UEditableRoot
              v-if="canEdit"
              :disabled="isCommitting"
              :activation-mode="isCommitting ? 'none' : 'focus'"
              submit-mode="enter"
              :model-value="packImage.name"
              :default-value="packImage.name"
              @update:state="
                () => {
                  if (draft?.shortcode === shortcode) draft = undefined
                }
              "
              @before-update:model-value="
                (value, details) => {
                  if (getNameError(shortcode, value)) details.cancel()
                }
              "
              @update:model-value="name => (images[shortcode]!.name = name.trim())"
            >
              <UEditableArea hide-icons-when-active :trailing-icon="ICON__EDIT">
                <UEditableInput
                  :maxlength="100"
                  class="ps-1.25"
                  @input="(e: Event) => (draft = { shortcode, name: (e.target as HTMLInputElement).value })"
                />
                <UEditablePreview />
              </UEditableArea>
            </UEditableRoot>
            <p v-else>{{ packImage.name }}</p>

            <p
              v-if="draft?.shortcode === shortcode && getNameError(shortcode, draft.name)"
              class="text-danger shrink-0 min-w-0 truncate"
            >
              {{ getNameError(shortcode, draft.name) }}
            </p>
          </div>
          <div v-else-if="packImage.present && uploads.has(packImage.name)" class="ps-1 flex flex-col w-full">
            <span>{{ packImage.name }}</span>
            <UProgressBar
              v-if="uploads.get(packImage.name)"
              class="w-full"
              :progress="uploads.get(packImage.name)!.progress.value"
            />
          </div>
          <p v-else class="ps-1.5 line-through" :class="!packImage.present && 'opacity-50'">{{ shortcode }}</p>

          <div class="shrink-0 grow" />

          <div class="pe-0.5 shrink-0">
            <UButton
              v-if="canEdit"
              :disabled="isCommitting"
              size="icon-sm"
              :variant="packImage.present ? 'danger' : 'ghost-raised'"
              @click="handleRemove(shortcode, packImage)"
            >
              <Icon :name="packImage.present ? ICON__DELETE : ICON__UNDO" />
            </UButton>
          </div>
        </div>
      </VirtualList>
    </div>
  </div>
</template>
