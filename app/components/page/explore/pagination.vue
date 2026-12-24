<script lang="ts" setup>
const props = defineProps<{
  baseUrl: string
  isFetchingInitial: boolean
  canPaginateBackward: boolean
  canPaginateForward: boolean
  error: Error | null
  pageCount: number | undefined
}>()

const { page } = usePublicRoomsState(props.baseUrl)

function handlePaginate(dir: 'f' | 'b') {
  if (dir === 'f') {
    if (props.canPaginateForward) page.value += 1

    return
  }

  if (props.canPaginateBackward) page.value -= 1
}
</script>

<template>
  <div class="grid grid-cols-3 items-center">
    <div class="mr-auto flex gap-2 items-center justify-center">
      <UButton :disabled="!canPaginateBackward" @click="handlePaginate('b')">
        <Icon :name="ICON__PREVIOUS" />
        <span>{{ $t('explore.pagination.previous') }}</span>
      </UButton>
    </div>

    <div class="text-sm font-medium mx-auto">
      <template v-if="!error">
        <p v-if="!isFetchingInitial">{{ $t('explore.pagination.page', { page }) }}</p>
        <USkeleton v-else class="h-1lh w-16" />
      </template>
    </div>

    <div class="ml-auto flex gap-2 items-center justify-center">
      <UButton :disabled="!canPaginateForward" @click="handlePaginate('f')">
        <Icon :name="ICON__NEXT" />
        <span>{{ $t('explore.pagination.next') }}</span>
      </UButton>
    </div>
  </div>
</template>
