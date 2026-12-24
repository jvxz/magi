<script lang="ts" setup>
defineProps<{ count: number }>()
</script>

<template>
  <div class="p-2 h-full relative">
    <USkeleton v-for="item in count" :key="item" class="mb-3 h-10 w-full" />
  </div>
</template>
