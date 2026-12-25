<script lang="ts" setup>
import type { RoomMember } from 'matrix-js-sdk'

import type { UMenuItemEmits } from '../u/menu-item/index.vue'

defineProps<{ roomMember: RoomMember }>()
defineEmits<UMenuItemEmits>()
</script>

<template>
  <UMenuItem @select="$emit('select', $event)">
    <Icon :name="ICON__AT" />
    <span>{{ $t('menu.mention', { name: resolveUserName(roomMember) }) }}</span>
  </UMenuItem>
</template>
