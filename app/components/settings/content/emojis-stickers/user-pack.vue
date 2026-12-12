<script lang="ts" setup>
import { injectSettingsDialogContext } from '../../dialog.vue'
import { injectSettingsContentEmojisStickersContext } from '../emojis-stickers.vue'

const { userEmotes } = useUserImagePacks()

const { hasUnsavedChanges } = injectSettingsDialogContext()
</script>

<template>
  <USettingGroupRoot>
    <USettingGroupHeader class="flex-row max-h-1lh items-center justify-between">
      <USettingGroupTitle>User pack</USettingGroupTitle>
    </USettingGroupHeader>

    <USettingGroupContent as-child>
      <UCardGroupRoot>
        <USettingCompositeImagePacksItem
          v-if="userEmotes"
          :togglable="false"
          :pack="userEmotes"
          :has-pack="true"
          :links-enabled="hasUnsavedChanges"
        />
      </UCardGroupRoot>
    </USettingGroupContent>
  </USettingGroupRoot>
</template>
