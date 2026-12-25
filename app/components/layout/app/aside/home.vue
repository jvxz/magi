<template>
  <div class="flex h-header-height w-full justify-center">
    <LayoutAppAsideButton as-child :tooltip="$t('common.home')" class="relative">
      <NuxtLink :to="{ name: 'me' }" active-class="anchor-name-active">
        <Icon :name="ICON__HOME" class="text-foreground size-6" />
      </NuxtLink>
    </LayoutAppAsideButton>
  </div>
</template>
