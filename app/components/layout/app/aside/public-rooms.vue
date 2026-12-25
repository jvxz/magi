<template>
  <LayoutAppAsideButton as-child :tooltip="$t('explore.title')">
    <NuxtLink
      :to="{
        name: 'explore',
        params: { baseUrl: 'matrix.org' },
      }"
      active-class="anchor-name-active"
    >
      <Icon :name="ICON__EXPLORE" class="text-foreground size-6" />
    </NuxtLink>
  </LayoutAppAsideButton>
</template>
