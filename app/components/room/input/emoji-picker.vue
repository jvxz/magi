<script lang="ts" setup>
import type { MediaPickerItem } from '~/components/u/media-picker/root.vue'

import { injectRoomInstanceContext } from '../instance.vue'

const { inputEditor, room, space } = injectRoomInstanceContext()

function onPick(item: MediaPickerItem) {
  if (item.type !== 'emoji') return

  inputEditor.value
    ?.chain()
    .focus()
    .insertContent([
      { attrs: getEmojiNodeAttrs(item.emoji), type: 'emoji' },
      { text: ' ', type: 'text' },
    ])
    .run()
}
</script>

<template>
  <PopoverRoot>
    <PopoverTrigger as-child>
      <UButton variant="ghost-raised" size="icon">
        <Icon :name="ICON__EMOJI" class="size-5" />
      </UButton>
    </PopoverTrigger>

    <PopoverPortal>
      <PopoverContent as-child>
        <KeepAlive>
          <UMediaPickerRoot :room-ids="[room.roomId]" :space-ids="space ? [space.roomId] : []" @pick="onPick">
            <UMediaPickerSearch />
            <UMediaPickerEmojiList />
          </UMediaPickerRoot>
        </KeepAlive>
      </PopoverContent>
    </PopoverPortal>
  </PopoverRoot>
</template>
