<script setup lang="ts">
import type { Signup } from '@/domain/types'

defineProps<{ signup: Signup }>()
defineEmits<{ remove: [] }>()
</script>

<template>
  <div class="chip" :class="{ novice: signup.isNovice }">
    <span v-if="signup.isNovice" class="star" title="Novice">🌱</span>
    <span v-if="signup.withChild" title="Vient avec enfant(s)">👶</span>
    <span>{{ signup.firstName }}</span>
    <button aria-label="Retirer l'inscription" @click="$emit('remove')">×</button>
  </div>
</template>

<style scoped>
.chip {
  display: flex;
  align-items: center;
  gap: 6px;
  background: var(--paper);
  border: 1px solid var(--line);
  border-radius: 99px;
  padding: 5px 6px 5px 12px;
  font-size: 0.85rem;
}

.chip.novice {
  border-color: var(--gold);
  background: #fbf3de;
}

.star {
  color: var(--gold);
  font-size: 0.8rem;
}

button {
  border: none;
  background: var(--line);
  color: var(--ink-soft);
  width: 18px;
  height: 18px;
  border-radius: 50%;
  font-size: 0.7rem;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  line-height: 1;
}
</style>
