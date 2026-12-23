<script lang="ts" setup>
import { EventType } from 'matrix-js-sdk'

import { injectEventListItemContext } from './generic.vue'

const { event } = injectEventListItemContext()

const body = computed(() => resolveSystemMessage(event.value))
</script>

<template>
  <RoomEvent :event-type="event.getType()" data-event-type="member" class="flex gap-2 items-center">
    <Icon v-if="body.icon" :name="body.icon" class="text-muted-foreground size-4" />
    <p class="text-sm text-muted-foreground">
      <RenderMd :content="body.message" />
    </p>
  </RoomEvent>
</template>
