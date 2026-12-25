<script lang="ts" setup>
import { injectSpaceMembersListContext } from '~/pages/app/space/[spaceId]/members.vue'

const { filteredMembers, inputQuery, spaceId } = injectSpaceMembersListContext()
const hasQuery = computed(() => !!inputQuery.value.trim().length)

const invitedMemberCount = useRoomComputed(spaceId, r => r?.getInvitedMemberCount())
</script>

<template>
  <UShowcaseHeader>
    <UShowcaseTitle>
      <span>{{ $t('common.members') }}</span>
    </UShowcaseTitle>

    <UShowcaseDetails>
      <UShowcaseDetailsItem>
        <Icon :name="ICON__MEMBER_COUNT" />
        <span>{{ $t('space.members.joined', { count: filteredMembers.length }) }}</span>
      </UShowcaseDetailsItem>

      <template v-if="!hasQuery">
        <UInlineSeparatorRoot />
        <UShowcaseDetailsItem>
          <Icon :name="ICON__INVITE" />
          <span>{{ $t('space.members.invited', { count: invitedMemberCount ?? 0 }) }}</span>
        </UShowcaseDetailsItem>
      </template>
      <p v-else class="text-muted-foreground">{{ $t('space.members.filtered') }}</p>
    </UShowcaseDetails>
  </UShowcaseHeader>
</template>
