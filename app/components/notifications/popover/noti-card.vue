<script lang="ts" setup>
import type { UToastRootProps } from '~/components/u/toast/root.vue'

import { INJECTION_KEY__IS_TOAST } from '~/components/u/toast/provider.vue'

export type NotiCardProps = Pick<UToastRootProps, 'description' | 'title' | 'actions' | 'icon'> &
  Pick<AppNotification, 'id'>

const props = defineProps<NotiCardProps>()
const emits = defineEmits<{
  dismiss: []
}>()

const { dismiss } = useNotifications()
function handleDismiss() {
  emits('dismiss')
  dismiss(props.id)
}

const { remove: _removeToast } = useToast()
const removeToast = () => _removeToast(props.id)

const isToast = inject(INJECTION_KEY__IS_TOAST)
</script>

<template>
  <UAlertIcon v-if="icon" :name="icon" />

  <UAlertContent class="shrink-0 size-full">
    <slot>
      <UToastTitle v-if="title">
        {{ title }}
      </UToastTitle>

      <UToastDescription v-if="description">
        {{ description }}
      </UToastDescription>
    </slot>

    <slot name="footer" :handle-dismiss :is-toast :remove-toast>
      <UAlertFooter>
        <UButton v-if="!isToast" size="sm" @click="handleDismiss">{{ $t('common.dismiss') }}</UButton>
      </UAlertFooter>
    </slot>
  </UAlertContent>
</template>
