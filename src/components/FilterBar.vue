<script setup lang="ts">
import { computed } from 'vue'
import type { Filters } from '@/domain/types'

const filters = defineModel<Filters>('filters', { required: true })
const showFilters = defineModel<boolean>('showFilters', { required: true })
const showPast = defineModel<boolean>('showPast', { required: true })

const chips: { key: keyof Filters; label: string }[] = [
  { key: 'valid', label: 'Validée' },
  { key: 'notValid', label: 'Non validée' },
  { key: 'novice', label: 'Novice' },
  { key: 'blocked', label: 'Inscriptions bloquées' },
]

const activeCount = computed(() => Object.values(filters.value).filter(Boolean).length)

const toggle = (key: keyof Filters) =>
  (filters.value = { ...filters.value, [key]: !filters.value[key] })
</script>

<template>
  <div class="filters-toggle-wrap">
    <button
      class="filters-toggle"
      :class="{ active: showFilters }"
      @click="showFilters = !showFilters"
    >
      🔍 {{ showFilters ? 'Masquer les filtres' : 'Filtrer'
      }}{{ activeCount > 0 ? ` (${activeCount})` : '' }}
    </button>
  </div>
  <div v-if="showFilters" class="filters">
    <button
      v-for="chip in chips"
      :key="chip.key"
      class="filter-chip"
      :class="{ active: filters[chip.key] }"
      @click="toggle(chip.key)"
    >
      {{ chip.label }}
    </button>
  </div>
  <div class="past-toggle-wrap">
    <button class="past-toggle" :class="{ active: showPast }" @click="showPast = !showPast">
      {{ showPast ? '✓ Anciennes permanences affichées' : 'Afficher les anciennes permanences' }}
    </button>
  </div>
</template>

<style scoped>
.filters-toggle-wrap {
  padding: 8px 18px 0 18px;
}

.filters-toggle {
  background: var(--card);
  border: 1.5px solid var(--line);
  color: var(--ink);
  border-radius: 99px;
  padding: 8px 14px;
  font-size: 0.78rem;
  font-weight: 700;
  cursor: pointer;
}

.filters-toggle.active {
  background: var(--ink);
  border-color: var(--ink);
  color: #fff;
}

.filters {
  display: flex;
  gap: 7px;
  flex-wrap: wrap;
  padding: 10px 18px 4px 18px;
}

.filter-chip {
  background: var(--card);
  border: 1.5px solid var(--line);
  color: var(--ink-soft);
  border-radius: 99px;
  padding: 7px 12px;
  font-size: 0.75rem;
  font-weight: 600;
  cursor: pointer;
}

.filter-chip.active {
  background: var(--ink);
  border-color: var(--ink);
  color: #fff;
}

.past-toggle-wrap {
  padding: 6px 18px 2px 18px;
}

.past-toggle {
  width: 100%;
  background: transparent;
  border: 1px dashed var(--line);
  color: var(--ink-soft);
  border-radius: 9px;
  padding: 8px;
  font-size: 0.76rem;
  font-weight: 600;
  cursor: pointer;
}

.past-toggle.active {
  border-color: var(--gold);
  color: var(--gold);
  background: #fbf3de;
}
</style>
