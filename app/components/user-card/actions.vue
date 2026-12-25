<script lang="ts" setup>
const { open } = useSettingsDialog()
</script>

<template>
  <div class="flex shrink-0 gap-2 items-center">
    <UserCardActionButton
      :button-icon="ICON__MUTE"
      :button-label="$t('user_card.mute')"
      :arrow-label="$t('user_card.input_settings')"
    />
    <UserCardActionButton
      :button-icon="ICON__DEAFEN"
      :button-label="$t('user_card.deafen')"
      :arrow-label="$t('user_card.output_settings')"
    />
    <UTooltipRoot>
      <UTooltipTrigger as-child>
        <UButton variant="ghost" size="icon" class="group/btn" @click="open = true">
          <Icon
            :name="ICON__USER_SETTINGS"
            class="size-5 duration-0 ease group-hover/btn:rotate-180 group-hover/btn:duration-1100 motion-reduce:duration-0!"
          />
        </UButton>
      </UTooltipTrigger>
      <UTooltipContent>{{ $t('user_card.user_settings') }}</UTooltipContent>
    </UTooltipRoot>
  </div>
</template>
