<script lang="ts" setup>
defineProps<{ notification: AppNotification<'error'> }>()

const { copy } = useClipboard()
</script>

<template>
  <NotificationsPopoverNotiCard
    :id="notification.id"
    :description="notification.payload.description"
    :title="notification.payload.title"
    :icon="ICON__ERROR"
  >
    <template #footer="{ handleDismiss, isToast }">
      <UAlertFooter v-if="isDefined(notification.payload.raw) || isDefined(notification.payload.link) || !isToast">
        <UButton v-if="isDefined(notification.payload.link)" size="sm" variant="ghost" as-child>
          <NuxtLink :to="notification.payload.link" external target="_blank">{{ $t('common.learn_more') }}</NuxtLink>
        </UButton>
        <UButton v-if="!isToast" size="sm" @click="handleDismiss">{{ $t('common.dismiss') }}</UButton>
        <UButton
          v-if="isDefined(notification.payload.raw)"
          variant="danger"
          size="sm"
          @click="copy(notification.payload.raw)"
        >
          {{ $t('notifications.copy_error') }}
        </UButton>
      </UAlertFooter>
    </template>
  </NotificationsPopoverNotiCard>
</template>
