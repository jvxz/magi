<script lang="ts">
import type { AuthDict } from 'matrix-js-sdk'
import type { AlertDialogEmits, AlertDialogProps } from 'reka-ui'

import { AuthType } from 'matrix-js-sdk'
import { useForwardPropsEmits } from 'reka-ui'

import { DialogUiaStagePassword, DialogUiaStageRecaptcha } from '#components'

const flowMap: Partial<
  Record<
    string,
    { name: string; component?: Component; icon: string; title?: string; description?: string; submittable?: boolean }
  >
> = {
  [AuthType.Email]: {
    get description() {
      return t('dialog.uia.email.description')
    },
    icon: ICON__EMAIL,
    name: 'email',
    submittable: false,
    get title() {
      return t('dialog.uia.email.title')
    },
  },
  [AuthType.Password]: {
    component: DialogUiaStagePassword,
    icon: ICON__PASSWORD,
    name: 'password',
  },
  [AuthType.Recaptcha]: {
    component: DialogUiaStageRecaptcha,
    get description() {
      return t('dialog.uia.recaptcha.description')
    },
    icon: ICON__RECAPTCHA,
    name: 'recaptcha',
    submittable: false,
    get title() {
      return t('dialog.uia.recaptcha.title')
    },
  },
}

export interface DialogUiaContext {
  handleSubmit: () => void
  isFormValid: Ref<boolean>
  authDict: Ref<AuthDict | object>
}

export const [injectDialogUiaContext, provideDialogUiaContext] = createContext<DialogUiaContext>('DialogUia')
</script>

<script lang="ts" setup>
export type UiaDialogProps = AlertDialogProps
export type UiaDialogEmits = AlertDialogEmits

const props = defineProps<UiaDialogProps>()
const emits = defineEmits<UiaDialogEmits>()

const isFormValid = ref(false)

const { authInstance, authState, dialogOpen, isBusy, submitStage } = useInteractiveAuth()

const authDict = ref<AuthDict>({})

const handleSubmit = () => {
  if (isFormValid.value && !isBusy.value)
    submitStage({
      ...authDict.value,
      session: authInstance.value?.getSessionId(),
      type: authState.value?.nextStage,
    })
}

provideDialogUiaContext({
  authDict,
  handleSubmit,
  isFormValid,
})

const delegated = reactiveOmit(props, ['open'])
const forwarded = useForwardPropsEmits(delegated, emits)

const currentState = computed(() => (authState.value?.nextStage ? flowMap[authState.value.nextStage] : null))
</script>

<template>
  <UAlertDialogRoot v-bind="forwarded" v-model:open="dialogOpen">
    <UAlertDialogContent class="z-uia" data-slot="uia-alert-dialog-content">
      <UAlertDialogHeader>
        <UAlertDialogTitle>
          {{ currentState?.title || $t('dialog.uia.default_title') }}
        </UAlertDialogTitle>
        <UAlertDialogDescription>
          {{ currentState?.description || $t('dialog.uia.default_description') }}
        </UAlertDialogDescription>
      </UAlertDialogHeader>

      <component :is="currentState?.component || 'div'" />

      <UAlertDialogFooter>
        <UAlertDialogCancel>{{ $t('common.cancel') }}</UAlertDialogCancel>
        <UButton
          v-if="currentState?.submittable !== false"
          :is-loading="isBusy"
          :disabled="!isFormValid"
          @click="handleSubmit"
        >
          <span>{{ $t('common.continue') }}</span>
        </UButton>
      </UAlertDialogFooter>
    </UAlertDialogContent>
  </UAlertDialogRoot>
</template>
