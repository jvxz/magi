<script lang="ts" setup>
import { injectRoomInstanceContext } from '../instance.vue'

const { room } = injectRoomInstanceContext()

const { areMembersTyping, typingMembers } = useRoomMembersTyping(room)

const first3TypingMembers = computed(() => [...typingMembers.value].slice(0, 3))
const typingMembersDiff = computed(() => Math.max(0, typingMembers.value.size - 3))

const NAME_SLOTS = ['first', 'second', 'third'] as const
</script>

<template>
  <div class="text-xs px-4 py-1 flex gap-1 h-fit items-center">
    <template v-if="areMembersTyping">
      <div class="pr-4 flex gap-0.5 items-center">
        <div v-for="i in 3" :key="i" class="dot-pulse-animation rounded-full bg-muted-foreground size-2" />
      </div>

      <i18n-t
        :keypath="
          typingMembersDiff
            ? 'room.typing.many'
            : first3TypingMembers.length === 3
              ? 'room.typing.three'
              : first3TypingMembers.length === 2
                ? 'room.typing.two'
                : 'room.typing.one'
        "
        :plural="typingMembersDiff"
        scope="global"
        tag="p"
      >
        <template v-for="(member, i) in first3TypingMembers" :key="member" #[NAME_SLOTS[i]!]>
          <UseRoomMember v-slot="{ roomMember }" :user="member" :room>
            <span class="font-medium">{{ resolveUserName(roomMember) }}</span>
          </UseRoomMember>
        </template>
        <template #count>{{ typingMembersDiff }}</template>
      </i18n-t>
    </template>
  </div>
</template>

<style scoped>
.dot-pulse-animation {
  --duration: 1.25s;
  animation: var(--duration) ease-out infinite backwards dot-pulse;
  animation-delay: calc(var(--duration) / sibling-count() * (sibling-index() - 1));
}

@keyframes dot-pulse {
  0%,
  60%,
  100% {
    opacity: 25%;
    transform: scale(0.85);
  }
  25% {
    opacity: 100%;
    transform: scale(1);
  }
}
</style>
