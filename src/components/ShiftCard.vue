<script setup lang="ts">
import { computed } from 'vue'
import { useShifts } from '@/composables/useShifts'
import { formatDate } from '@/domain/dates'
import { shiftStatus } from '@/domain/shifts'
import type { Shift } from '@/domain/types'
import SignupChip from './SignupChip.vue'
import SignupForm from './SignupForm.vue'

const props = defineProps<{ shift: Shift; signupOpen: boolean }>()
defineEmits<{ openSignup: []; closeSignup: [] }>()

const { signups, removeSignup } = useShifts()

const list = computed(() => signups.value[props.shift.id] ?? [])
const status = computed(() => shiftStatus(list.value))

const badge = computed(() => {
  if (props.shift.blocked) return { cls: 'blocked', text: 'Pas besoin de bénévole sur ce créneau' }
  const { isValidated, count } = status.value
  if (isValidated) return { cls: 'ok', text: 'Ouverture validée' }
  if (count === 0) return { cls: 'danger', text: 'Aucun·e inscrit·e' }
  if (count === 1) return { cls: 'warn', text: '1 personne — il en manque' }
  return { cls: 'warn', text: 'Il faut un·e confirmé·e' }
})

async function remove(signupId: string) {
  if (!confirm('Retirer cette inscription ?')) return
  try {
    await removeSignup(props.shift.id, signupId)
  } catch {
    alert('La suppression a échoué, vérifiez la connexion et réessayez.')
  }
}
</script>

<template>
  <div class="card" :class="badge.cls">
    <div class="card-top">
      <div>
        <div class="card-date">{{ formatDate(shift.date) }}</div>
        <div class="card-label">{{ shift.label }}</div>
      </div>
      <div class="status-badge" :class="badge.cls">{{ badge.text }}</div>
    </div>

    <div v-if="list.length > 0" class="chips">
      <SignupChip v-for="s in list" :key="s.id" :signup="s" @remove="remove(s.id)" />
    </div>

    <div v-if="status.needsBinome" class="binome-warn">
      ⚠️ Il faut au moins un·e bénévole confirmé·e avec un·e novice.
    </div>

    <div class="card-actions">
      <SignupForm
        v-if="signupOpen && !shift.blocked"
        :shift-id="shift.id"
        @close="$emit('closeSignup')"
      />
      <button v-else-if="!shift.blocked" class="signup-toggle" @click="$emit('openSignup')">
        S'inscrire à cette permanence
      </button>
    </div>
  </div>
</template>

<style scoped>
.card {
  background: var(--card);
  border-radius: 14px;
  border: 1px solid var(--line);
  border-left: 6px solid var(--danger);
  overflow: hidden;
}

.card.ok {
  border-left-color: var(--ok);
}

.card.blocked {
  border-left-color: var(--blue);
  background: var(--blue-bg);
}

.card.warn {
  border-left-color: var(--warn);
}

.card-top {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  padding: 12px 14px 8px 14px;
  gap: 10px;
}

.card-date {
  font-size: 1rem;
  font-weight: 700;
}

.card-label {
  font-size: 0.78rem;
  color: var(--ink-soft);
}

.status-badge {
  font-size: 0.68rem;
  font-weight: 700;
  padding: 4px 9px;
  border-radius: 99px;
  white-space: nowrap;
}

.status-badge.ok {
  background: var(--ok-bg);
  color: var(--ok);
}

.status-badge.warn {
  background: var(--warn-bg);
  color: var(--warn);
}

.status-badge.blocked {
  background: var(--blue-bg);
  color: var(--blue);
}

.status-badge.danger {
  background: var(--danger-bg);
  color: var(--danger);
}

.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
  padding: 0 14px 10px 14px;
}

.binome-warn {
  margin: 0 14px 10px 14px;
  padding: 8px 10px;
  background: var(--warn-bg);
  color: var(--warn);
  font-size: 0.76rem;
  border-radius: 9px;
  font-weight: 600;
}

.card-actions {
  padding: 0 14px 12px 14px;
}

.signup-toggle {
  width: 100%;
  padding: 9px;
  border-radius: 9px;
  border: 1.5px solid var(--ink);
  background: transparent;
  color: var(--ink);
  font-weight: 700;
  font-size: 0.85rem;
  cursor: pointer;
}

.signup-toggle:active {
  background: var(--ink);
  color: #fff;
}
</style>
