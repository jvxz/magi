<script lang="ts" setup>
import { JoinRule } from 'matrix-js-sdk'

const props = defineProps<{ roomId: string }>()

const params = useKnownSearchParams()
const via = computed(() => toArray(params.value.via ?? []))
const { data: summary, isLoading: isSummaryLoading } = useRoomSummary(() => props.roomId, via)

const name = computed(() => summary.value?.name ?? props.roomId)

const { inviteIds } = useInvites()
const isInvited = computed(() => inviteIds.value.has(props.roomId))
const canAttemptJoin = computed(
  () => isInvited.value || (summary.value ? summary.value?.join_rule === JoinRule.Public : true),
)

const { join } = useRoomActions(() => props.roomId)

const { t } = useI18n()
const joinRuleDescription = computed(() => {
  switch (summary.value?.join_rule as JoinRule | undefined) {
    case JoinRule.Public:
      return t('room.preview.join_rule.public')
    case JoinRule.Private:
      return t('room.preview.join_rule.private')
    case JoinRule.Restricted:
      return t('room.preview.join_rule.restricted')
    case JoinRule.Knock:
      return t('room.preview.join_rule.knock')
    case JoinRule.Invite:
      return t('room.preview.join_rule.invite')
    default:
      return undefined
  }
})
</script>

<template>
  <div class="flex size-full items-center justify-center">
    <div class="flex flex-col gap-4 max-w-md w-full">
      <!-- avatar -->
      <USkeleton v-if="isSummaryLoading" class="rounded size-16" />
      <MatrixAvatar
        v-else
        :src="summary?.avatar_url"
        :alt="name"
        :placeholder-key="roomId"
        square
        class="rounded size-16"
      />

      <div class="flex flex-col gap-1">
        <div class="flex gap-2 items-center">
          <!-- title -->
          <h1 v-if="!isSummaryLoading" class="text-xl font-semibold">
            {{ name }}
          </h1>
          <USkeleton v-else class="text-xl h-1lh w-3/4" />

          <!-- join rule icon -->
          <UTooltipRoot v-if="summary?.join_rule">
            <UTooltipTrigger as-child>
              <Icon :name="summary.join_rule === JoinRule.Public ? ICON__PUBLIC : ICON__PRIVATE" />
            </UTooltipTrigger>

            <UTooltipContent> {{ joinRuleDescription }} </UTooltipContent>
          </UTooltipRoot>
        </div>

        <!-- room id -->
        <p v-if="summary" class="text-sm text-muted-foreground">{{ roomId }}</p>
      </div>

      <!-- description -->
      <p v-if="summary?.topic" class="text-sm text-muted-foreground">
        {{ summary.topic }}
      </p>

      <!-- details -->
      <div v-if="summary" class="flex flex-col gap-1">
        <p class="text-sm flex gap-1 items-center">
          <Icon :name="ICON__MEMBERS" />
          <i18n-t
            keypath="common.member_count"
            :plural="summary.num_joined_members"
            scope="global"
            tag="span"
            class="tabular-nums"
          >
            <template #count>{{ $n(summary.num_joined_members) }}</template>
          </i18n-t>
        </p>
      </div>

      <!-- actions -->
      <div class="flex gap-1">
        <!-- <UTooltipRoot :disabled="!!summary && summary?.join_rule !== JoinRule.Public && !isSummaryLoading"> -->
        <UTooltipRoot :disabled="canAttemptJoin || isSummaryLoading">
          <UTooltipTrigger as-child>
            <UButton
              variant="default"
              :is-loading="join.isPending.value"
              :disabled="isSummaryLoading || !canAttemptJoin"
              @click="join.mutate({ via })"
            >
              <span v-if="isInvited">{{ $t('room.preview.accept_invite') }}</span>
              <span v-else>{{ $t('room.preview.join') }}</span>
            </UButton>
          </UTooltipTrigger>

          <UTooltipContent>{{ $t('room.preview.not_public') }}</UTooltipContent>
        </UTooltipRoot>

        <UButton v-if="summary" :disabled="!summary.world_readable" variant="outline">{{
          $t('room.preview.peek')
        }}</UButton>
      </div>
    </div>
  </div>
</template>
