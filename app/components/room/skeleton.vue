<script lang="ts" setup>
const props = defineProps<{ roomId: string }>()
const count = useCachedCount(
  () => `${props.roomId}-members`,
  () => undefined,
  8,
)
</script>

<template>
  <LayoutAppSlot name="page-header">
    <LayoutAppPageHeader>
      <USkeleton class="w-32 h-1lh" />
    </LayoutAppPageHeader>
  </LayoutAppSlot>

  <RoomLayout inert>
    <div class="grid h-[calc(100%-3rem)] w-full content-end absolute overflow-hidden">
      <RoomPaginateSkeleton />
      <div data-ignore class="h-12" />
    </div>

    <RoomInputShell>
      <USkeleton class="w-lg rounded-sm h-1lh text-lg absolute top-1/2 -translate-y-1/2" />
    </RoomInputShell>

    <template #aside>
      <RoomMembersListSkeleton :count="count" />
    </template>
  </RoomLayout>
</template>
