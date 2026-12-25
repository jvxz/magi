<script lang="ts" setup generic="T extends ImagePack">
const { pack, linksShown = true } = defineProps<{
  pack: T
  linksEnabled: boolean
  linksShown?: boolean
  hasPack: boolean
  togglable: boolean
}>()
const emit = defineEmits<{
  linkAbort: []
  addPack: [pack: T]
  removePack: [pack: T]
}>()

const { getRoute } = useRoomNavigation()
const { openDialog } = useGlobalDialog()

const roomId = computed(() => (pack.type === 'room' ? pack.roomId : undefined))
const roomName = useRoomComputed(
  () => roomId.value,
  r => (r ? resolveRoomName(r) : undefined),
)
const packName = computed(() => resolveImagePackName(pack))

const avatarUrl = computed(() => resolveImagePackAvatar(pack))
</script>

<template>
  <UCardGroupItem variant="raised">
    <div class="flex flex-row gap-2">
      <UCardGroupItemImage :dialog="avatarUrl ? { type: 'image', url: avatarUrl, alt: packName } : undefined" as-child>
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

          <UTooltipIconRoot
            v-if="isPackUsableAs(pack, 'emoticon')"
            class="text-muted-foreground"
            name="imagePackEmoji"
          />
          <UTooltipIconRoot
            v-if="isPackUsableAs(pack, 'sticker')"
            class="text-muted-foreground"
            name="imagePackSticker"
          />
        </UCardGroupItemTitle>
        <UCardGroupItemDescription>
          <span>{{ $t('common.image_count', objectKeys(pack.images).length) }}</span>

          <template v-if="linksShown && roomName">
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
              <NuxtLink v-if="linksEnabled && roomId" :to="getRoute(roomId)">
                {{ roomName }}
              </NuxtLink>
              <span v-else>{{ roomName }}</span>
            </UButton>
          </template>
        </UCardGroupItemDescription>
      </UCardGroupItemHeader>

      <UCardGroupItemFooter class="flex shrink-0 gap-2 items-center">
        <UButton size="icon" variant="ghost" @click="openDialog('viewImagePack', { pack })">
          <Icon :name="ICON__GO" />
        </UButton>

        <template v-if="togglable">
          <UButton v-if="!hasPack" size="icon" @click="emit('addPack', pack)">
            <Icon :name="ICON__ADD" />
          </UButton>

          <UButton v-else size="icon" variant="danger" @click="emit('removePack', pack)">
            <Icon :name="ICON__DELETE" />
          </UButton>
        </template>
      </UCardGroupItemFooter>
    </div>
  </UCardGroupItem>
</template>
