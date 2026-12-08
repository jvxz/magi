<script lang="ts" setup>
import type { SortSelectModelValue } from '~/components/u/sort-select/root.vue'

const { client } = useMatrixClient()
const packs = useMatrixComputed(['onRoomStateUpdate', 'onRoomStateEvents'], () => getAllRoomImagePacks(client.value))

const idOpen = ref()

const { roomPacks } = useUserImagePacks()
const { sortState } = useSortRegion('userSettingsRoomPacks')
const sortedPacks = computed(() => {
  const res = [...packs.value].toSorted((a, b) => {
    switch (sortState.value.option) {
      case 'enabled': {
        const aEnabled = !!roomPacks.value?.has(a[1].id)
        const bEnabled = !!roomPacks.value?.has(b[1].id)
        if (aEnabled && !bEnabled) return -1
        if (bEnabled && !aEnabled) return 1
        return 0
      }
      case 'date-created':
        return a[1].createdAt - b[1].createdAt

      case 'name':
      default: {
        const aName = resolveImagePackName(a[1])
        const bName = resolveImagePackName(b[1])
        return aName.localeCompare(bName)
      }
    }
  })

  return new Map(sortState.value.dir === 'asc' ? res : res.toReversed())
})
</script>

<template>
  <USettingGroupRoot>
    <USettingGroupHeader class="flex-row items-center justify-between max-h-1lh">
      <span>Room packs</span>
      <USortSelectComposite
        v-model:model-value="sortState"
        :options="['name', 'enabled', 'date-created']"
        variant="soft"
        class="self-end"
      />
    </USettingGroupHeader>

    <USettingGroupContent as-child>
      <UCardGroupRoot>
        <template v-for="(pack, i) of sortedPacks.values()" :key="pack.id">
          <UCardGroupSeparator v-if="i" />
          <SettingsContentEmojisStickersRoomPacksItem v-model:id-open="idOpen" :pack />
        </template>
      </UCardGroupRoot>
    </USettingGroupContent>
  </USettingGroupRoot>
</template>
