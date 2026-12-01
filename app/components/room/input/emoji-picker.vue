<script lang="ts" setup>
import { injectRoomInstanceContext } from '../instance.vue'

const { inputEditor, room, space } = injectRoomInstanceContext()

function onPick(emoji: Emoji) {
  inputEditor.value
    ?.chain()
    .focus()
    .insertContent([
      { attrs: getEmojiNodeAttrs(emoji), type: 'emoji' },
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
