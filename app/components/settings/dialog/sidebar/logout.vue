<script lang="ts" setup>
const open = ref(false)
const { logout } = useAuth()
</script>

<template>
  <UAlertDialogRoot v-model:open="open" :prevent-close="logout.isLoading.value">
    <UAlertDialogTrigger as-child>
      <UButton variant="ghost" class="justify-start">
        <Icon :name="ICON__LOGOUT" /> <span>{{ $t('settings.logout.action') }}</span>
      </UButton>
    </UAlertDialogTrigger>
    <UAlertDialogContent>
      <UAlertDialogHeader>
        <UAlertDialogTitle>{{ $t('settings.logout.action') }}</UAlertDialogTitle>
        <UAlertDialogDescription>{{ $t('settings.logout.confirm') }}</UAlertDialogDescription>
      </UAlertDialogHeader>
      <UAlertDialogFooter>
        <UAlertDialogCancel>{{ $t('common.cancel') }}</UAlertDialogCancel>
        <UButton variant="danger" :is-loading="logout.isLoading.value" @click.prevent="logout.executeImmediate()">
          <span>{{ $t('settings.logout.action') }}</span>
        </UButton>
      </UAlertDialogFooter>
    </UAlertDialogContent>
  </UAlertDialogRoot>
</template>
