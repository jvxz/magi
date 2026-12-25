<script lang="ts" setup>
import type { MediaPickerItem, UMediaPickerRootEmits, UMediaPickerRootProps } from './root.vue'

export interface UMediaPickerCompositeProps extends Pick<UMediaPickerRootProps, 'room'> {
  defaultValue: MediaPickerItem['type']
}

export interface UMediaPickerCompositeEmits extends UMediaPickerRootEmits {}

defineProps<UMediaPickerCompositeProps>()
const emit = defineEmits<UMediaPickerCompositeEmits>()

const { bump: bumpRecentEmoji } = useRecentEmojis()
const { bump: bumpRecentSticker } = useRecentStickers()
const handlePick = (item: MediaPickerItem) => {
  emit('pick', item)

  switch (item.type) {
    case 'emoji':
      return bumpRecentEmoji(item.emoji.key)
    case 'sticker':
      return bumpRecentSticker(item.sticker.key)
  }
}
</script>

<template>
  <UMediaPickerRoot :room @pick="handlePick" @section-action="e => emit('sectionAction', e)">
    <template #tab-list>
      <UMediaPickerTabList :default-value>
        <UMediaPickerTabListItem value="emoji">{{ $t('ui.media_picker.emojis') }}</UMediaPickerTabListItem>
        <UMediaPickerTabListItem value="sticker">{{ $t('ui.media_picker.stickers') }}</UMediaPickerTabListItem>
      </UMediaPickerTabList>
    </template>

    <template #default="{ activeTab }">
      <UMediaPickerSearch />

      <UMediaPickerStickerList v-if="activeTab === 'sticker'" />
      <UMediaPickerEmojiList v-else-if="activeTab === 'emoji'" />
    </template>
  </UMediaPickerRoot>
</template>
