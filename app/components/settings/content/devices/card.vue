<script lang="ts" setup>
import { CollapsibleRoot } from '#components'

import { injectSettingsContentDevicesContext } from '../devices.vue'

const { device } = defineProps<{
  device: DeviceEntry | undefined
  isCurrent?: boolean
}>()

const { deleteDevice, isDeletingAnyDevice, renameDevice, deviceRenaming, deviceDeleting, renameMutation, now } =
  injectSettingsContentDevicesContext()

const { t } = useI18n()

const keyNameMap = computed(() => ({
  device_id: t('settings.devices.field.device_id'),
  display_name: t('settings.devices.field.display_name'),
  last_seen_ip: t('settings.devices.field.ip_address'),
  last_seen_ts: t('settings.devices.field.last_active'),
  last_seen_user_agent: t('settings.devices.field.user_agent'),
  'org.matrix.msc3852.last_seen_user_agent': t('settings.devices.field.user_agent'),
}))

const details = computed(() =>
  device
    ? pick(omitBy(device, isNil), [
        'device_id',
        'display_name',
        'last_seen_ts',
        'last_seen_ip',
        'last_seen_user_agent',
        'org.matrix.msc3852.last_seen_user_agent',
      ])
    : undefined,
)

const { query } = useAuthMetadata()
const { isLoading: isLoadingAuthMetadata } = query

const timeSinceActiveText = computed(() =>
  device?.last_seen_ts
    ? t('settings.devices.last_active', { time: formatTimeAgoIntl(new Date(device.last_seen_ts), {}, now.value) })
    : t('settings.devices.last_active_unknown'),
)

const verified = computed(() => !!device?.crypto?.verified)
const isDeletingDevice = computed(() => deviceDeleting.value === device?.device_id)
const isRenamingDevice = computed(() => renameMutation.isPending.value && deviceRenaming.value === device?.device_id)
</script>

<template>
  <CollapsibleRoot as-child>
    <UCardGroupItem class="w-full" variant="raised">
      <div class="flex gap-3 items-center">
        <div class="rounded-sm bg-surface-top flex shrink-0 size-12 items-center justify-center">
          <Icon :name="ICON__DEVICE" class="size-1/2" />
        </div>

        <UCardGroupItemHeader class="flex flex-col w-full self-stretch justify-evenly">
          <UCardGroupItemTitle v-if="device" class="flex gap-2 text-clip">
            <span :title="device.display_name ?? device.device_id" class="w-fit truncate">
              {{ device.display_name ?? device.device_id }}
            </span>

            <UTooltipRegionTrigger region="deviceListVerifiedIcon" :value="{ verified }">
              <Icon v-if="verified" class="text-muted-foreground" :name="ICON__VERIFIED" />
              <Icon v-else class="text-danger" :name="ICON__ERROR" />
            </UTooltipRegionTrigger>
          </UCardGroupItemTitle>
          <USkeleton v-else class="rounded-sm h-1em w-1/4" />

          <UCardGroupItemDescription v-if="device" class="text-clip">
            <CollapsibleTrigger as-child>
              <UButton
                :title="$t('settings.devices.more_details')"
                variant="ghost-inline"
                class="group font-normal gap-1.5 data-[state=open]:text-muted-foreground"
              >
                <template v-if="isCurrent">
                  <div class="rounded-full bg-success size-0.5em" />
                  <span class="text-success">{{ $t('settings.devices.current') }}</span>
                  <UInlineSeparatorRoot />
                </template>
                <span>{{ timeSinceActiveText }}</span>
                <Icon :name="ICON__CHEVRON_DOWN" class="h-1em group-data-[state=open]:rotate-180" />
              </UButton>
            </CollapsibleTrigger>
          </UCardGroupItemDescription>
          <USkeleton v-else class="rounded-sm h-1em w-1/3" />
        </UCardGroupItemHeader>

        <div v-if="device" class="flex shrink-0 gap-1 items-center">
          <UButton
            :disabled="isLoadingAuthMetadata || isDeletingAnyDevice"
            :is-loading="isRenamingDevice"
            size="icon"
            variant="ghost"
            @click="renameDevice(device.device_id)"
          >
            <Icon :name="ICON__EDIT" />
          </UButton>

          <UButton
            :disabled="isLoadingAuthMetadata || isDeletingAnyDevice"
            :is-loading="isDeletingDevice"
            size="icon"
            variant="ghost"
            @click="deleteDevice(device.device_id)"
          >
            <Icon :name="ICON__DELETE" />
          </UButton>
        </div>
      </div>

      <CollapsibleContent class="ps-14 bg-transparent w-full">
        <ul v-if="details" class="text-sm pt-2 gap-x-2 grid grid-cols-[auto_1fr] *:(flex flex-col gap-1)">
          <div class="text-muted-foreground">
            <span v-for="key in objectKeys(details)" :key>
              {{ keyNameMap[key] }}
            </span>
          </div>

          <div>
            <template v-for="[key, value] in objectEntries(details)" :key>
              <UClickToCopy as-child side="right" class="text-xs">
                <UButton variant="link">
                  <template v-if="key === 'last_seen_ts'">
                    <NuxtTime v-if="value" v-bind="PROPS__NUXT_TIME_FULL" :datetime="value" />
                    <span v-else class="text-muted-foreground font-normal italic">{{
                      $t('settings.devices.unknown')
                    }}</span>
                  </template>

                  <span v-else>{{ value }}</span>
                </UButton>
              </UClickToCopy>
            </template>
          </div>
        </ul>
      </CollapsibleContent>
    </UCardGroupItem>
  </CollapsibleRoot>
</template>
