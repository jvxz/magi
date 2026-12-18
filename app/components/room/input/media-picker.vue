<script lang="ts" setup>
import type { MediaPickerItem } from '~/components/u/media-picker/root.vue'

import { injectRoomInstanceContext } from '../instance.vue'

const { inputEditor, room } = injectRoomInstanceContext()
const { sendSticker } = useRoomMessaging(room)

const open = ref(false)
const defaultValue = ref<MediaPickerItem['type']>('emoji')

function handleOpen(type: MediaPickerItem['type']) {
  defaultValue.value = type
  open.value = true
}

function onPick(item: MediaPickerItem) {
  switch (item.type) {
    case 'emoji': {
      inputEditor.value
        ?.chain()
        .focus()
        .insertContent([
          { attrs: getEmojiNodeAttrs(item.emoji), type: 'emoji' },
          { text: ' ', type: 'text' },
        ])
        .run()
      break
    }
    case 'sticker': {
      sendSticker(item.sticker)
      break
    }
  }

  open.value = false
}
</script>

<template>
  <PopoverRoot v-model:open="open">
    <PopoverAnchor class="flex">
      <UButton variant="ghost-raised" size="icon" @click="handleOpen('sticker')">
        <Icon :name="ICON__STICKER" class="size-5" />
      </UButton>
      <UButton variant="ghost-raised" size="icon" @click="handleOpen('emoji')">
        <Icon :name="ICON__EMOJI" class="size-5" />
      </UButton>
    </PopoverAnchor>

    <PopoverPortal>
      <PopoverContent :side-offset="27" :align-offset="-50" align="end" as-child>
        <UMediaPickerComposite
          :room
          :default-value
          @pick="onPick"
          @section-action="
            s => {
              open = false
            }
          "
        />
      </PopoverContent>
    </PopoverPortal>
  </PopoverRoot>
</template>
