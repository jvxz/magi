<script lang="ts" setup>
const { pack } = defineProps<{
  pack: ImagePack
  linksEnabled: boolean
  hasPack: boolean
}>()
const emit = defineEmits<{
  linkAbort: []
  addPack: [pack: ImagePack]
  removePack: [pack: ImagePack]
}>()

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

const resolveImageUrl = useResolveImageUrlFn()
const avatarUrl = computed(() => resolveImagePackAvatar(pack))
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
          <UCardGroupItemTitle class="flex gap-1 items-center">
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

            <UButton
              variant="ghost-inline"
              class="text-xs font-normal"
              as-child
              @click="
                () => {
                  if (!linksEnabled) emit('linkAbort')
                }
              "
            >
              <NuxtLink v-if="linksEnabled" :to="getRoute(pack.roomId)">
                {{ roomName }}
              </NuxtLink>
              <span v-else>{{ roomName }}</span>
            </UButton>
          </UCardGroupItemDescription>
        </UCardGroupItemHeader>

        <UCardGroupItemFooter class="flex shrink-0 gap-2 items-center">
          <UCollapsibleTrigger
            size="icon"
            variant="ghost"
            class="text-muted-foreground flex items-center justify-center hover:text-foreground reka-open:text-foreground"
          >
            <UCollapsibleTriggerIcon />
          </UCollapsibleTrigger>

          <UButton v-if="!hasPack" size="icon" @click="emit('addPack', pack)">
            <Icon :name="ICON__ADD" />
          </UButton>

          <UButton v-else size="icon" variant="danger" @click="emit('removePack', pack)">
            <Icon :name="ICON__DELETE" />
          </UButton>
        </UCardGroupItemFooter>
      </div>

      <UCollapsibleContent class="pt-2 flex flex-row flex-wrap gap-4">
        <div
          v-for="(image, shortcode) of pack.images"
          :key="image.url"
          class="flex grow basis-[calc((100%-2rem)/3)] gap-2 min-w-48 items-center"
        >
          <UImageZoom :payload="{ type: 'image', url: image.url, alt: shortcode }">
            <img
              square
              :src="resolveImageUrl(image.url, { size: 'small' })"
              loading="lazy"
              decoding="async"
              :alt="shortcode"
              class="size-8"
              @error.once="e => ((e.target as HTMLImageElement).src = resolveImageUrl(image.url, { size: 'full' })!)"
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
