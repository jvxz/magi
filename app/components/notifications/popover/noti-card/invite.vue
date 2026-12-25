<script lang="ts" setup>
const props = defineProps<{ notification: AppNotification<'invite'> }>()

const room = useRoom(() => props.notification.payload.roomId)

const roomName = useRoomComputed(room, r => (r ? resolveRoomName(r) : props.notification.payload.roomId))
const inviter = useInviter(room)

const { handleNotiDismiss } = useInvites()
</script>

<template>
  <NotificationsPopoverNotiCard v-bind="notification" @dismiss="handleNotiDismiss(notification.id)">
    <UToastTitle>{{ $t('notifications.invite.title', { room: roomName }) }}</UToastTitle>

    <UToastDescription>
      {{
        inviter
          ? $t('notifications.invite.description_by', { room: roomName, user: resolveUserName(inviter) })
          : $t('notifications.invite.description', { room: roomName })
      }}
    </UToastDescription>

    <template #footer="{ handleDismiss, isToast, removeToast }">
      <UAlertFooter>
        <UButton v-if="!isToast" size="sm" @click="handleDismiss">{{ $t('common.dismiss') }}</UButton>
        <UButton variant="default" size="sm" as-child @click="removeToast">
          <NuxtLink :to="{ name: 'invites' }">{{ $t('notifications.invite.go') }}</NuxtLink>
        </UButton>
      </UAlertFooter>
    </template>
  </NotificationsPopoverNotiCard>
</template>
