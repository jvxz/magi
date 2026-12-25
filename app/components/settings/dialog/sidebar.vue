<script lang="ts" setup>
import { useFilter } from 'reka-ui'

import type { UInputRef } from '~/components/u/input.vue'

import { injectSettingsDialogContext } from '../dialog.vue'

const { self } = useSelf()
const { searchQuery } = useSettingsDialog()
const { tab } = injectSettingsDialogContext()

const inputRef = useTemplateRef<UInputRef>('input')
onStartTyping(() => inputRef.value?.$el?.focus())

const { contains } = useFilter({ sensitivity: 'base' })

function categorySearchText<K extends SettingsCategory>(categoryKey: K): string {
  const cat = SETTINGS__CATEGORY_METADATA[categoryKey]
  const items = SETTINGS__ITEM_METADATA[categoryKey]
  const fromItems: string[] = []
  for (const [settingKey, meta] of objectEntries(items))
    fromItems.push(String(settingKey), meta.title, meta.description)

  return [cat.key, cat.title, ...fromItems].join(' ')
}

const filteredCategories = computed(() =>
  SETTINGS__CATEGORIES.filter(key => {
    const cat = SETTINGS__CATEGORY_METADATA[key]
    return contains(categorySearchText(cat.key), searchQuery.value.trim())
  }).map(k => SETTINGS__CATEGORY_METADATA[k]),
)
</script>

<template>
  <div class="rounded-l-lg flex shrink-0 flex-col gap-4 h-full">
    <UButton
      variant="ghost"
      class="group text-foreground font-normal shrink-0 gap-3.5 h-14 w-full items-center justify-center"
    >
      <MatrixUserAvatar :user="self?.userId" :size="48" class="shrink-0 h-full w-auto aspect-square" />
      <div class="flex flex-col h-full w-full justify-evenly *:w-fit">
        <span class="font-medium">{{ self?.displayName }}</span>
        <span class="text-muted-foreground group-hover:text-foreground">
          {{ $t('settings.sidebar.edit_profile') }}
          <Icon :name="ICON__EDIT_PROFILE" class="h-0.6lh" />
        </span>
      </div>
    </UButton>

    <div class="shrink-0 grid place-items-center">
      <UInput
        ref="input"
        v-model:model-value="searchQuery"
        :placeholder="$t('common.search')"
        class="w-full"
        :leading-icon="ICON__SEARCH"
      />
    </div>

    <UDialogSidebarLayoutGroup v-model:model-value="tab">
      <UDialogSidebarLayoutGroupItem
        v-for="entry in filteredCategories"
        :key="entry.key"
        :value="entry.key"
        as-child
        @pointerdown.prevent
        @click="tab = entry.key"
      >
        <UButton
          variant="ghost"
          class="justify-start data-[active]:text-foreground data-[active]:bg-selected hover:bg-hover"
        >
          <Icon :name="entry.icon" class="size-4" />
          {{ upperFirst(entry.title) }}
        </UButton>
      </UDialogSidebarLayoutGroupItem>
    </UDialogSidebarLayoutGroup>

    <div class="flex-1" />

    <SettingsDialogSidebarLogout />
  </div>
</template>
