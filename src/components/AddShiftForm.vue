<script setup lang="ts">
import { ref } from 'vue'
import { useShifts } from '@/composables/useShifts'

const emit = defineEmits<{ close: [] }>()
const { addShift } = useShifts()

const date = ref('')
const label = ref('')
const busy = ref(false)

async function submit() {
  if (!date.value) return
  busy.value = true
  try {
    await addShift(date.value, label.value.trim() || 'Permanence')
    emit('close')
  } catch {
    alert("L'ajout a échoué, vérifiez la connexion et réessayez.")
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <div class="add-form">
    <div><label for="new-date">Date</label><input id="new-date" v-model="date" type="date" /></div>
    <div>
      <label for="new-label">Intitulé (ex: Vendredi soir)</label>
      <input id="new-label" v-model="label" type="text" placeholder="Permanence" />
    </div>
    <div class="row">
      <button class="btn-ghost" @click="emit('close')">Annuler</button>
      <button class="btn-primary" :disabled="busy" @click="submit">Ajouter</button>
    </div>
  </div>
</template>

<style scoped>
.add-form {
  background: var(--card);
  border: 1.5px dashed var(--line);
  border-radius: 14px;
  padding: 14px;
  margin-top: 8px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

label {
  font-size: 0.78rem;
  color: var(--ink-soft);
  font-weight: 600;
}

input[type='date'],
input[type='text'] {
  padding: 10px 12px;
  border-radius: 9px;
  border: 1.5px solid var(--line);
  font-size: 0.95rem;
  width: 100%;
  background: var(--paper);
}

.row {
  display: flex;
  gap: 8px;
}

.row button {
  flex: 1;
}
</style>
