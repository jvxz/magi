<script lang="ts" setup>
import { injectSettingsDialogContext } from '../../dialog.vue'
import { injectSettingsContentEmojisStickersContext } from '../emojis-stickers.vue'

const { pack } = defineProps<{ pack: ImagePack }>()

const { animatePrevent, hasUnsavedChanges } = injectSettingsDialogContext()
const { unsavedChanges } = injectSettingsContentEmojisStickersContext()

const { getRoute } = useRoomNavigation()

const idOpen = defineModel<string>('idOpen')
const open = computed({
  get: () => idOpen.value === pack.id,
  set: open => (open ? (idOpen.value = pack.id) : (idOpen.value = undefined)),
})

const roomName = useRoomComputed(
  () => pack.roomId,
  r => resolveRoomName(r!),
)
const packName = computed(() => resolveImagePackName(pack))

const hasPack = computed(() => !!unsavedChanges.unsavedChanges.value.rooms[pack.roomId]?.[pack.stateKey])

const resolveImageUrl = useResolveImageUrlFn()
const avatarUrl = computed(() => resolveImagePackAvatar(pack))

const handleAdd = () => {
  const newContent = addUserRoomImagePacks(unsavedChanges.unsavedChanges.value, [
    { packIds: [pack.stateKey], roomId: pack.roomId },
  ])
  unsavedChanges.unsavedChanges.value = newContent
}

const handleDelete = () => {
  const newContent = removeUserRoomImagePacks(unsavedChanges.unsavedChanges.value, [
    { packIds: [pack.stateKey], roomId: pack.roomId },
  ])
  unsavedChanges.unsavedChanges.value = newContent
}
</script>

<template>
  <UCollapsibleRoot v-model:open="open">
    <UCardGroupItem variant="raised">
      <div class="flex flex-row gap-2">
        <UCardGroupItemImage
          :dialog="avatarUrl ? { type: 'image', url: avatarUrl, alt: packName } : undefined"
          as-child
        >
          <MatrixAvatar
            :src="avatarUrl"
            :alt="roomName"
            placeholder-variant="empty-strong"
            square
            :placeholder-key="pack.id"
          />
        </UCardGroupItemImage>

        <UCardGroupItemHeader class="flex-1">
          <UCardGroupItemTitle class="flex items-center gap-1">
            <span>{{ packName }}</span>

            <UTooltipRoot v-if="isPackUsableAs(pack, 'emoticon')" disable-hoverable-content>
              <UTooltipTrigger as-child>
                <Icon class="text-muted-foreground" :name="ICON__EMOJI" />
              </UTooltipTrigger>

              <UTooltipContent> Usable as emojis </UTooltipContent>
            </UTooltipRoot>

            <UTooltipRoot v-if="isPackUsableAs(pack, 'sticker')" disable-hoverable-content>
              <UTooltipTrigger as-child>
                <Icon class="text-muted-foreground" :name="ICON__STICKER" />
              </UTooltipTrigger>

              <UTooltipContent> Usable as stickers </UTooltipContent>
            </UTooltipRoot>
          </UCardGroupItemTitle>
          <UCardGroupItemDescription>
            <span>{{ objectKeys(pack.images).length }} images</span>

            <UInlineSeparatorRoot />

            <UButton @click="animatePrevent" variant="ghost-inline" class="text-xs font-normal" as-child>
              <NuxtLink v-if="!hasUnsavedChanges" :to="getRoute(pack.roomId)">
                {{ roomName }}
              </NuxtLink>
              <span v-else>{{ roomName }}</span>
            </UButton>
          </UCardGroupItemDescription>
        </UCardGroupItemHeader>

        <UCardGroupItemFooter class="shrink-0 flex items-center gap-2">
          <UCollapsibleTrigger
            size="icon"
            variant="ghost"
            class="flex items-center justify-center text-muted-foreground reka-open:text-foreground hover:text-foreground"
          >
            <UCollapsibleTriggerIcon />
          </UCollapsibleTrigger>

          <UButton v-if="!hasPack" @click="handleAdd" size="icon">
            <Icon :name="ICON__ADD" />
          </UButton>

          <UButton v-else size="icon" @click="handleDelete" variant="danger">
            <Icon :name="ICON__DELETE" />
          </UButton>
        </UCardGroupItemFooter>
      </div>

      <UCollapsibleContent class="flex flex-wrap flex-row pt-2 gap-4">
        <div
          v-for="(image, shortcode) of pack.images"
          :key="image.url"
          class="grow basis-[calc((100%-2rem)/3)] min-w-48 flex items-center gap-2"
        >
          <UImageZoom :payload="{ type: 'image', url: image.url, alt: shortcode }">
            <img
              square
              :src="resolveImageUrl(image.url, { size: 'small' })"
              @error="e => ((e.target as HTMLImageElement).src = resolveImageUrl(image.url, { size: 'full' })!)"
              loading="lazy"
              decoding="async"
              :alt="shortcode"
              class="size-8"
            />
          </UImageZoom>

          <UClickToCopy as-child>
            <span class="text-sm truncate">{{ shortcode }}</span>
          </UClickToCopy>
        </div>
      </UCollapsibleContent>
    </UCardGroupItem>
  </UCollapsibleRoot>
</template>
