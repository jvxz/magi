<script lang="ts" setup>
import type { UMenuItemEmits } from '../u/menu-item/index.vue'

defineProps<{ payload: GlobalDialogMap['image'] | undefined }>()
defineEmits<UMenuItemEmits>()

const { openDialog } = useGlobalDialog()
</script>

<template>
  <UMenuItem :disabled="!payload" @select="($emit('select', $event), payload && openDialog('image', payload))">
    <Icon :name="ICON__VIEW_AVATAR" />
    <span>{{ $t('menu.view_avatar') }}</span>
  </UMenuItem>
</template>
