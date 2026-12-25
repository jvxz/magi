<script lang="ts" setup>
definePageMeta({
  name: 'invites',
})

const { t } = useI18n()

defineAppLabel({ label: () => t('me.invites.title') })

const { invites } = useInvites()

const contextMenuOpen = ref(false)
watch(
  () => invites.value.size,
  () => (contextMenuOpen.value = false),
)
</script>

<template>
  <LayoutAppSlot name="page-header">
    <LayoutAppPageHeader :icon="ICON__INBOX">{{ $t('me.invites.title') }}</LayoutAppPageHeader>
  </LayoutAppSlot>

  <LayoutAppGenericPage class="pb-page-y-padding size-full">
    <UShowcaseRoot>
      <UShowcaseHeader>
        <UShowcaseTitle>{{ $t('me.invites.title') }}</UShowcaseTitle>
      </UShowcaseHeader>
    </UShowcaseRoot>

    <UShowcaseSeparator />

    <UShowcaseContent class="size-full">
      <UContextMenuRegionRoot v-model:open="contextMenuOpen" name="invite">
        <template v-if="invites.size">
          <UCardGroupRoot variant="raised">
            <template v-for="(inviteRoom, i) in invites" :key="inviteRoom.roomId">
              <UCardGroupSeparator v-if="i" />
              <PageMeInvitesCard :invite-room />
            </template>
          </UCardGroupRoot>
        </template>

        <UEmptyRoot v-else class="size-full items-center justify-center">
          <UEmptyIcon variant="naked" :name="ICON__INBOX" />
          <UEmptyDescription>{{ $t('me.invites.empty') }}</UEmptyDescription>
        </UEmptyRoot>

        <UContextMenuRegionContent v-slot="{ payload }" name="invite">
          <PageMeInvitesCardContextMenu :payload />
        </UContextMenuRegionContent>
      </UContextMenuRegionRoot>
    </UShowcaseContent>
  </LayoutAppGenericPage>
</template>
