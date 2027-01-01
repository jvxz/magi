<script lang="ts" setup>
import { injectEventListItemContext } from './generic.vue'

const { event } = injectEventListItemContext()
const { t } = useI18n()
const body = computed(() => resolveSystemMessage(event.value, t))
</script>

<template>
  <RoomEvent
    v-if="!body.unknown"
    :event-type="event.getType()"
    data-event-type="member"
    class="flex gap-2 items-center"
  >
    <Icon v-if="body.icon" :name="body.icon" class="text-muted-foreground size-4" />
    <p class="text-sm text-muted-foreground">
      <RenderMd :content="body.message" />
    </p>
  </RoomEvent>
</template>
