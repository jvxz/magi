<script lang="ts" setup>
import {
  DialogCodeViewer,
  DialogDeleteMessage,
  DialogRoomSettings,
  DialogImage,
  DialogInvite,
  DialogLeave,
  DialogText,
  DialogEditImage,
  DialogReactionsViewer,
  DialogViewImagePack,
  DialogEnableImagePack,
} from '#components'

const { stack } = useGlobalDialog()

const dialogs: Record<GlobalDialog, Component> = {
  codeViewer: DialogCodeViewer,
  deleteMessage: DialogDeleteMessage,
  editImage: DialogEditImage,
  enableImagePack: DialogEnableImagePack,
  image: DialogImage,
  invite: DialogInvite,
  leave: DialogLeave,
  reactionsViewer: DialogReactionsViewer,
  roomSettings: DialogRoomSettings,
  text: DialogText,
  viewImagePack: DialogViewImagePack,
}
</script>

<template>
  <component :is="dialogs[item.name]" v-for="item in stack" :key="item.id" v-bind="item" v-model:open="item.open" />

  <DialogUia />
</template>
