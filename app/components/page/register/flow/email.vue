<script lang="ts" setup>
import { email, required, sameAs, withMessage } from '@regle/rules'

import { injectAuthLayoutContext } from '~/layouts/auth.vue'

const { t } = useI18n()
const { clearFormError, matrixClient, setFormError } = injectAuthLayoutContext()

const form = ref({
  confirmPassword: '',
  email: '',
  password: '',
  username: '',
})

const { r$ } = useRegle(form, {
  confirmPassword: {
    required,
    sameAs: withMessage(
      sameAs(() => form.value.password),
      () => t('auth.register.passwords_mismatch'),
    ),
  },
  email: {
    email: withMessage(email, () => t('auth.register.invalid_email')),
    required,
  },
  password: { required },
  username: { required },
})
const { login, register } = useAuth()
const { isPending: isLoggingIn } = login
const { error: registerError, isPending: isRegistering, reset: resetRegisterError } = register

whenever(registerError, err => {
  if (authErrors.EMAIL_IN_USE.is(err)) r$.$setExternalErrors({ email: [err.message] })
  if (authErrors.EMAIL_RATE_LIMITED.is(err)) setFormError(err)
})
watch(
  () => r$.email.$value,
  () => {
    if (registerError.value) {
      resetRegisterError()
      r$.$clearExternalErrors()
    }
  },
)

async function handleSubmit() {
  if (r$.$invalid || isRegistering.value || isLoggingIn.value) return

  clearFormError()

  await register.mutateAsync({
    email: r$.email.$value!,
    manualClient: matrixClient.value,
    password: r$.password.$value!,
    username: r$.username.$value!,
  })

  return navigateTo('/app/me/home', { external: true })
}
</script>

<template>
  <form class="contents" @submit.prevent="handleSubmit">
    <FormInput
      v-model:model-value="r$.username.$value"
      required
      :label="$t('auth.username')"
      :error="r$.username.$errors"
    />
    <FormInput
      v-model:model-value="r$.email.$value"
      required
      :label="$t('auth.register.email')"
      :error="r$.email.$errors"
    />
    <FormInput
      v-model:model-value="r$.password.$value"
      type="password"
      required
      :label="$t('auth.password')"
      :error="r$.password.$errors"
    />
    <FormInput
      v-model:model-value="r$.confirmPassword.$value"
      type="password"
      required
      :label="$t('auth.register.confirm_password')"
      :error="r$.confirmPassword.$errors"
    />

    <UButton
      :is-loading="isRegistering || isLoggingIn"
      :disabled="r$.$invalid"
      size="lg"
      variant="default"
      class="w-full"
      @click="handleSubmit"
    >
      <span>{{ $t('auth.register.submit') }}</span>
    </UButton>
  </form>
</template>
