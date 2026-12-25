<script lang="ts" setup>
import type { RouteLocationRaw } from 'vue-router'

const { payload } = useContextMenuRegion('homeRoom')

const { isRoomPinned, pinRoom, unpinRoom } = usePinnedRooms()
const { blacklistRoom, removeRecentRoom } = useRecentRooms()

const isPinned = computed(() => (payload.value ? isRoomPinned(payload.value.room.roomId) : false))

const handlePin = () => (payload.value ? (!isPinned.value ? pinRoom : unpinRoom)(payload.value?.room) : noop)

const to = computed<RouteLocationRaw | undefined>(() =>
  payload.value
    ? payload.value?.room.kind === 'direct'
      ? {
          name: 'direct-room',
          params: {
            directRoomId: payload.value?.room.roomId,
          },
        }
      : {
          name: 'space-room',
          params: {
            roomId: payload.value?.room.roomId,
            spaceId: payload.value?.room.spaceId,
          },
        }
    : undefined,
)
</script>

<template>
  <UContextMenuRegionContent v-if="payload" name="homeRoom" align="start">
    <UContextMenuItem as-child>
      <NuxtLink :to>
        <Icon :name="ICON__OPEN_ROOM" />
        <span>{{ $t('common.go_to_room') }}</span>
      </NuxtLink>
    </UContextMenuItem>
    <UContextMenuItem @select="handlePin">
      <Icon :name="isPinned ? ICON__UNPIN : ICON__PIN" />
      <span>{{ isPinned ? $t('me.home.unpin_room') : $t('me.home.pin_room') }}</span>
    </UContextMenuItem>

    <template v-if="payload.type === 'recent'">
      <UContextMenuSeparator />
      <UContextMenuItem @select="removeRecentRoom(payload.room.roomId)">
        <Icon :name="ICON__DELETE" />
        <span>{{ $t('me.home.remove_from_recents') }}</span>
      </UContextMenuItem>
      <UContextMenuItem @select="blacklistRoom(payload.room.roomId)">
        <Icon :name="ICON__BLOCK" />
        <span>{{ $t('me.home.never_show_in_recents') }}</span>
      </UContextMenuItem>
    </template>
  </UContextMenuRegionContent>
</template>
