<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import AddShiftForm from '@/components/AddShiftForm.vue'
import AppHeader from '@/components/AppHeader.vue'
import FilterBar from '@/components/FilterBar.vue'
import StatusLegend from '@/components/StatusLegend.vue'
import ShiftList from '@/components/ShiftList.vue'
import { useShifts } from '@/composables/useShifts'
import { generateDefaultShifts, matchesFilters, mergeShifts, shiftStatus } from '@/domain/shifts'
import type { Filters } from '@/domain/types'

const INITIAL_VISIBLE_COUNT = 34
const MORE_STEP = 5

const { extraShifts, signups, loading, error, load } = useShifts()

const filters = ref<Filters>({ valid: false, notValid: false, novice: false, blocked: false })
const showFilters = ref(false)
const showPast = ref(false)
const openAddForm = ref(false)
const visibleCount = ref(INITIAL_VISIBLE_COUNT)

// "Today" is read once here and passed down: the domain never reads the clock.
const today = new Date()
today.setHours(0, 0, 0, 0)

// "Voir plus" widens the search window into the future: there is no upper bound.
const shifts = computed(() =>
  mergeShifts(
    generateDefaultShifts(today, visibleCount.value + 10),
    extraShifts.value,
    today,
    showPast.value,
  ).filter((s) => matchesFilters(shiftStatus(signups.value[s.id] ?? []), filters.value, s.blocked)),
)

const filtersActive = computed(() => Object.values(filters.value).some(Boolean))

watch([filters, showPast], () => (visibleCount.value = INITIAL_VISIBLE_COUNT))
onMounted(load)
</script>

<template>
  <AppHeader @toggle-add="openAddForm = !openAddForm" />
  <StatusLegend />
  <FilterBar
    v-model:filters="filters"
    v-model:show-filters="showFilters"
    v-model:show-past="showPast"
  />
  <!-- Always rendered: its padding is part of the page rhythm, even with the form closed. -->
  <div class="add-wrap">
    <AddShiftForm v-if="openAddForm" @close="openAddForm = false" />
  </div>

  <p v-if="loading" class="message">Chargement…</p>
  <p v-else-if="error" class="message">
    Impossible de charger les permanences. Vérifiez la connexion et réessayez.
  </p>
  <template v-else>
    <p v-if="shifts.length === 0" class="message">
      {{
        filtersActive
          ? 'Aucune permanence ne correspond à ces filtres.'
          : 'Aucune permanence à venir. Ajoutez-en une !'
      }}
    </p>
    <ShiftList :shifts="shifts" />
    <div class="voir-plus-wrap">
      <button class="voir-plus-btn" @click="visibleCount += MORE_STEP">Voir plus</button>
    </div>
  </template>
</template>

<style scoped>
.add-wrap {
  padding: 8px 18px 4px 18px;
}

.voir-plus-wrap {
  padding: 6px 18px 4px 18px;
}

.voir-plus-btn {
  width: 100%;
  padding: 11px;
  border-radius: 10px;
  border: 1.5px solid var(--line);
  background: var(--card);
  color: var(--ink);
  font-weight: 700;
  font-size: 0.85rem;
  cursor: pointer;
}

.voir-plus-btn:active {
  background: var(--line);
}
</style>
