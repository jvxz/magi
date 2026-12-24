<template>
  <div class="mb-3 px-3 rounded flex shrink-0 flex-col w-full cursor-text bottom-0 absolute isolate">
    <slot name="above" />
    <div
      class="px-3.5 py-0 rounded bg-input flex gap-3.5 size-full min-h-user-card-height ring-1 ring-border ring-inset *:shrink-0 has-focus-visible:ring-border-strong"
    >
      <slot />
    </div>
    <slot name="below" />
  </div>
</template>
