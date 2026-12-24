<template>
  <div class="flex flex-1 size-full">
    <div class="flex flex-col size-full relative">
      <slot />
    </div>
    <div class="border-l border-border shrink-0 h-full w-72">
      <slot name="aside" />
    </div>
  </div>
</template>
