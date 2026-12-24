<script lang="ts" setup>
import { Preset, Visibility } from 'matrix-js-sdk'

const open = shallowRef(false)

const { r$ } = useRegle(
  { encrypt: false, userId: '' },
  {
    userId: regleUserIdDefs,
  },
)

whenever(() => open.value, r$.$reset)

const { createRoom } = useClientActions()
const { addRoomToDirectList } = useDirectRooms()
const { executeImmediate: handleCreate, isLoading: isCreating } = useAsyncState(async () => {
  r$.$touch()

  const { valid } = await r$.$validate()
  if (!valid) return

  const { userId } = r$.$value

  const { room_id } = await createRoom.mutateAsync({
    initial_state: r$.encrypt.$value ? [MATRIX__ROOM_INITIAL_STATE_ENCRYPTION] : undefined,
    invite: [userId],
    is_direct: true,
    preset: Preset.PrivateChat,
    visibility: Visibility.Private,
  })

  open.value = false

  await addRoomToDirectList(room_id, userId)

  return navigateTo({
    name: 'direct-room',
    params: {
      directRoomId: room_id,
    },
  })
}, undefined)

const inputEl = useTemplateRef('inputEl')
</script>

<template>
  <UDialogRoot v-model:open="open" :prevent-close="isCreating">
    <UTooltipRoot>
      <UDialogTrigger as-child>
        <UTooltipTrigger as-child>
          <button class="text-muted-foreground flex cursor-pointer items-center justify-center">
            <Icon :name="ICON__ADD" />
          </button>
        </UTooltipTrigger>
      </UDialogTrigger>
      <UTooltipContent>{{ $t('me.create_chat.title') }}</UTooltipContent>
    </UTooltipRoot>

    <UDialogContent @open-auto-focus.prevent="inputEl?.$el.focus()">
      <UDialogHeader :close-disabled="isCreating">
        <UDialogTitle>{{ $t('me.create_chat.title') }}</UDialogTitle>
        <UDialogDescription>{{ $t('me.create_chat.description') }}</UDialogDescription>
      </UDialogHeader>

      <form class="flex flex-col gap-2" @submit.prevent="handleCreate">
        <FormInput
          ref="inputEl"
          v-model="r$.userId.$value"
          :disabled="isCreating"
          :label="$t('me.create_chat.user_id')"
          placeholder="@alice:matrix.org"
          :error="r$.userId.$errors"
          disable-pw
          required
        />

        <UCheckboxCardRoot v-model:model-value="r$.encrypt.$value" :disabled="isCreating" class="w-full">
          <UCheckboxCardIcon :name="ICON__ENCRYPTED" />
          <UCheckboxCardContent>
            <UCheckboxCardTitle>{{ $t('me.create_chat.encrypt') }}</UCheckboxCardTitle>
            <UCheckboxCardDescription>
              <i18n-t keypath="me.create_chat.encrypt_description" scope="global">
                <template #warning>
                  <span class="font-medium underline">{{ $t('me.create_chat.encrypt_warning') }}</span>
                </template>
              </i18n-t>
            </UCheckboxCardDescription>
          </UCheckboxCardContent>

          <UCheckboxCardInput />
        </UCheckboxCardRoot>
      </form>

      <UDialogFooter>
        <UDialogClose :disabled="isCreating" variant="ghost">{{ $t('common.cancel') }}</UDialogClose>
        <UButton :disabled="r$.$invalid" :is-loading="isCreating" @click="handleCreate">
          <span>{{ $t('me.create_chat.submit') }}</span>
        </UButton>
      </UDialogFooter>
    </UDialogContent>
  </UDialogRoot>
</template>
