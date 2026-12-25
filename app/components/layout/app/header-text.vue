<script lang="ts" setup>
import type { MotionProps } from 'motion-v'

import { SyncState } from 'matrix-js-sdk'
import { AnimatePresence, motion } from 'motion-v'

const status = useMatrixStatus()

const { $ready } = useNuxtApp()
const { label } = useAppHeaderLabel()

const showInitializing = computed(() => !$ready.value || !status.value.isDataSynced || !label.value)

const motionProps: MotionProps = {
  animate: { opacity: 1, scale: 1, y: 0 },
  exit: { opacity: 0, y: -20 },
  initial: { opacity: 0, y: 20 },
  transition: { duration: 0.2, ease: [0.33, 1, 0.68, 1] },
}
</script>

<template>
  <div class="text-sm font-medium flex w-auto items-center justify-center relative">
    <AnimatePresence mode="popLayout" :initial="false">
      <motion.div v-if="showInitializing" key="ready" class="flex gap-2 items-center" v-bind="motionProps">
        <USpinner class="size-4" />
        <p class="text-sm font-medium">{{ $t('app.header.initializing') }}</p>
      </motion.div>

      <motion.div
        v-else-if="status.clientState === SyncState.Error"
        key="error"
        class="flex gap-2 items-center"
        v-bind="motionProps"
      >
        <Icon :name="ICON__OFFLINE" class="text-danger animate-pulse-alt" />
        <p class="text-danger">{{ $t('app.header.disconnected') }}</p>
      </motion.div>

      <motion.div
        v-else-if="status.clientState === SyncState.Reconnecting"
        key="reconnecting"
        class="flex gap-2 items-center"
        v-bind="motionProps"
      >
        <USpinner class="size-4 stroke-orange-900" />
        <p class="text-sm text-orange-400 font-medium">{{ $t('app.header.reconnecting') }}</p>
      </motion.div>

      <motion.div v-else key="room" v-bind="motionProps">
        {{ label }}
      </motion.div>
    </AnimatePresence>
  </div>
</template>
