<script lang="ts" setup>
import type { UMenuItemEmits } from '../u/menu-item/index.vue'

const props = defineProps<{ type: 'room' | 'space'; id: MaybeRoomOrId | undefined }>()
defineEmits<UMenuItemEmits>()

const { openDialog } = useGlobalDialog()
const room = useRoom(() => props.id)
</script>

<template>
  <UMenuItem
    :disabled="!room"
    variant="danger"
    @select="($emit('select', $event), room && openDialog('leave', { room }))"
  >
    <Icon :name="ICON__LEAVE" />
    <span>{{ type === 'space' ? $t('menu.leave_space') : $t('menu.leave_room') }}</span>
  </UMenuItem>
</template>
