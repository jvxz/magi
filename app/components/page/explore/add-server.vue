<script lang="ts" setup>
import { required } from '@regle/rules'

import type { UInputRef } from '~/components/u/input.vue'

const props = defineProps<{
  servers: string[]
}>()

const emits = defineEmits<{
  serverSubmit: [value: string]
}>()

const { t } = useI18n()

const open = shallowRef(false)

const { r$ } = useRegle(
  { homeserver: '' },
  {
    homeserver: {
      exists: withMessage(
        v => (v ? !props.servers.includes(v.toString()) : true),
        () => t('explore.add_server.already_added'),
      ),
      required: withMessage(required, () => t('explore.add_server.required')),
    },
  },
)

function handleSubmit() {
  r$.$touch()

  if (!r$.homeserver.$value || r$.$error) return

  open.value = false
  emits('serverSubmit', r$.homeserver.$value)
}

const inputRef = useTemplateRef<UInputRef>('input')
onStartTyping(() => inputRef.value?.$el?.focus())
</script>

<template>
  <UAlertDialogRoot
    v-model:open="open"
    @update:open="
      e => {
        if (e) r$.$reset()
      }
    "
  >
    <UAlertDialogTrigger as-child>
      <UAsideListButton>
        <UAsideListButtonIcon :icon="ICON__ADD" />
        <span class="font-medium">{{ $t('explore.add_server.action') }}</span>
      </UAsideListButton>
    </UAlertDialogTrigger>

    <UAlertDialogContent>
      <VisuallyHidden>
        <UAlertDialogTitle>{{ $t('explore.add_server.title') }}</UAlertDialogTitle>
      </VisuallyHidden>

      <form class="contents" @submit.prevent="handleSubmit">
        <UInput ref="input" v-model="r$.$value.homeserver" required placeholder="matrix.org" />
      </form>

      <UAlertDialogFooter class="flex w-full items-center">
        <Transition name="zoom">
          <UAlertDialogAnnotation v-if="r$.homeserver.$error" class="text-danger">
            {{ r$.homeserver.$errors[0] }}
          </UAlertDialogAnnotation>
        </Transition>

        <div class="flex gap-2 items-center">
          <UAlertDialogCancel>{{ $t('common.cancel') }}</UAlertDialogCancel>

          <UAlertDialogAction :disabled="!r$.$dirty || r$.$error" @click="handleSubmit">
            {{ $t('explore.add_server.action') }}
          </UAlertDialogAction>
        </div>
      </UAlertDialogFooter>
    </UAlertDialogContent>
  </UAlertDialogRoot>
</template>
