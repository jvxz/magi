<script lang="ts" setup>
const props = defineProps<{ roomId: string }>()
const status = useMatrixStatus()
const room = useRoom(() => props.roomId)
const joined = useRoomComputed(room, r => (r ? isJoined(r) : false))
</script>

<template>
  <RoomInstance v-if="room && joined" :room />
  <RoomSkeleton v-else-if="!status.isServerSynced" :room-id />
  <RoomPreview v-else :room-id />
</template>
