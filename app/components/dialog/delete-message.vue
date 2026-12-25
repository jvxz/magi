<script lang="ts" setup>
import type { AlertDialogProps } from 'reka-ui'

import type { GlobalDialogMap } from '~/composables/use-global-dialog'

export type DeleteMessageDialogProps = AlertDialogProps & GlobalDialogMap['deleteMessage']

const props = defineProps<DeleteMessageDialogProps>()

const open = defineModel<boolean>('open')

const delegated = reactiveOmit(props, ['open', 'eventId'])

const reason = ref('')
const { redact } = useRoomActions(
  () => props.roomId,
  () => props.eventId,
)

whenever(open, () => (reason.value = ''))
</script>

<template>
  <UAlertDialogRoot v-bind="delegated" v-model:open="open">
    <UAlertDialogContent>
      <UAlertDialogHeader class="mb-0">
        <UAlertDialogTitle>{{ $t('common.delete_message') }}</UAlertDialogTitle>
      </UAlertDialogHeader>

      <FormInput v-model:model-value="reason" :label="$t('dialog.delete_message.reason_label')" textarea />

      <UAlertDialogFooter class="items-center">
        <UAlertDialogAnnotation>{{ $t('dialog.delete_message.shift_hint') }}</UAlertDialogAnnotation>

        <UAlertDialogCancel>{{ $t('common.cancel') }}</UAlertDialogCancel>
        <UAlertDialogAction variant="danger" @click="redact.mutate({ reason })">{{
          $t('common.delete')
        }}</UAlertDialogAction>
      </UAlertDialogFooter>
    </UAlertDialogContent>
  </UAlertDialogRoot>
</template>
