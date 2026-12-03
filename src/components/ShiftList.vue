<script setup lang="ts">
import { computed, ref } from 'vue'
import { monthLabel } from '@/domain/dates'
import type { Shift } from '@/domain/types'
import ShiftCard from './ShiftCard.vue'

const props = defineProps<{ shifts: Shift[] }>()

// Only one signup form is open at a time.
const openSignupFor = ref<string | null>(null)

// Consecutive shifts sharing a month go under one title (input is already sorted by date).
const months = computed(() => {
  const groups: { label: string; shifts: Shift[] }[] = []
  for (const shift of props.shifts) {
    const label = monthLabel(shift.date)
    const last = groups[groups.length - 1]
    if (last?.label === label) last.shifts.push(shift)
    else groups.push({ label, shifts: [shift] })
  }
  return groups
})
</script>

<template>
  <template v-for="month in months" :key="month.label">
    <div class="month-title">{{ month.label }}</div>
    <div class="list">
      <ShiftCard
        v-for="shift in month.shifts"
        :key="shift.id"
        :shift="shift"
        :signup-open="openSignupFor === shift.id"
        @open-signup="openSignupFor = shift.id"
        @close-signup="openSignupFor = null"
      />
    </div>
  </template>
</template>

<style scoped>
.month-title {
  padding: 16px 18px 4px 18px;
  font-size: 0.8rem;
  font-weight: 700;
  text-transform: capitalize;
  color: var(--ink-soft);
}

.list {
  padding: 6px 18px 0 18px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
</style>
