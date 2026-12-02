<script lang="ts" setup>
import type { MediaPickerItem, UMediaPickerRootEmits, UMediaPickerRootProps } from './root.vue'

export interface UMediaPickerCompositeProps extends Pick<UMediaPickerRootProps, 'roomIds' | 'spaceIds'> {
  defaultValue: MediaPickerItem['type']
}

export interface UMediaPickerCompositeEmits extends UMediaPickerRootEmits {}

defineProps<UMediaPickerCompositeProps>()
defineEmits<UMediaPickerCompositeEmits>()
</script>

<template>
  <UMediaPickerRoot :room-ids :space-ids @pick="$emit('pick', $event)">
    <template #tab-list>
      <UMediaPickerTabList :default-value>
        <UMediaPickerTabListItem value="emoji"> Emojis </UMediaPickerTabListItem>
        <UMediaPickerTabListItem value="sticker"> Stickers </UMediaPickerTabListItem>
      </UMediaPickerTabList>
    </template>

    <template #default="{ activeTab }">
      <UMediaPickerSearch />

      <UMediaPickerStickerList v-if="activeTab === 'sticker'" />
      <UMediaPickerEmojiList v-else-if="activeTab === 'emoji'" />
    </template>
  </UMediaPickerRoot>
</template>
