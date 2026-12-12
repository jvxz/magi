<script lang="ts" setup generic="T extends ImagePack">
export interface USettingCompositeImagePacksProps<T extends ImagePack> {
  packs: Map<string, T>
  isEnabled: (pack: T) => boolean
  isTogglable: (pack: T) => boolean
  sortRegion: string
  label: string
  linksEnabled?: boolean
}

const { packs, isEnabled, sortRegion, linksEnabled = true } = defineProps<USettingCompositeImagePacksProps<T>>()

const emit = defineEmits<{
  linkAbort: []
  addPack: [pack: T]
  removePack: [pack: T]
}>()

const { sortState } = useSortRegion(() => sortRegion)
const sortedPacks = computed(() => {
  const res = [...packs].toSorted((a, b) => {
    switch (sortState.value.option) {
      case 'enabled': {
        const aEnabled = isEnabled(a[1])
        const bEnabled = isEnabled(b[1])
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
  <USettingGroupRoot data-slot="setting-composite-image-packs">
    <USettingGroupHeader class="flex-row items-center justify-between">
      <USettingGroupTitle>{{ label }}</USettingGroupTitle>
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
          <USettingCompositeImagePacksItem
            :pack
            :links-enabled
            :has-pack="isEnabled(pack)"
            :togglable="isTogglable(pack)"
            @link-abort="emit('linkAbort')"
            @add-pack="emit('addPack', $event)"
            @remove-pack="emit('removePack', $event)"
          />
        </template>
      </UCardGroupRoot>
    </USettingGroupContent>
  </USettingGroupRoot>
</template>
