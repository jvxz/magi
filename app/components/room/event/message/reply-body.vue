<script lang="ts" setup>
import { EventType } from 'matrix-js-sdk'

import type { RoomEventMessageBodyProps } from './body.vue'

const props = defineProps<RoomEventMessageBodyProps>()

const canShowText = computed(() => isMessageBodyEvent(props.event))
const type = computed(() => props.event.getType())
</script>

<template>
  <RoomEventMessageBody v-if="canShowText" :event reply />

  <template v-else>
    <span v-if="type === EventType.Sticker">
      {{ getStickerName(event) }}
    </span>

    <span v-else class="text-muted-foreground italic">{{ $t('room.message.reply_render_failed') }}</span>
  </template>
</template>
