<script lang="ts" setup>
defineProps<{
  title: PowerLevelName
  total: number
}>()

const { t } = useI18n()
const titles = computed<Record<PowerLevelName, string>>(() => ({
  admin: t('room.members.group.admin'),
  member: t('room.members.group.member'),
  moderator: t('room.members.group.moderator'),
  owner: t('common.owner'),
  unknown: t('room.members.group.unknown'),
}))
</script>

<template>
  <div class="text-xs text-muted-foreground font-medium px-2 pb-0.5 flex h-8 w-full items-end">
    <p>{{ titles[title] }} — {{ total }}</p>
  </div>
</template>
