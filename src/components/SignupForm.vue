<script setup lang="ts">
import { ref, useTemplateRef } from 'vue'
import { useShifts } from '@/composables/useShifts'

const props = defineProps<{ shiftId: string }>()
const emit = defineEmits<{ close: [] }>()
const { addSignup } = useShifts()

const nameInput = useTemplateRef('nameInput')
const firstName = ref('')
const isNovice = ref(false)
const withChild = ref(false)
const busy = ref(false)

async function submit() {
  const name = firstName.value.trim()
  if (!name) return nameInput.value?.focus()
  busy.value = true
  try {
    await addSignup(props.shiftId, {
      firstName: name,
      isNovice: isNovice.value,
      withChild: withChild.value,
    })
    emit('close')
  } catch {
    alert("L'inscription a échoué, vérifiez la connexion et réessayez.")
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <div class="signup-form">
    <input ref="nameInput" v-model="firstName" type="text" placeholder="Prénom" />
    <label class="checkbox-row"><input v-model="isNovice" type="checkbox" /> Je débute</label>
    <label class="checkbox-row"
      ><input v-model="withChild" type="checkbox" /> Je suis avec enfant(s)</label
    >
    <div class="row">
      <button class="btn-ghost" @click="emit('close')">Annuler</button>
      <button class="btn-primary" :disabled="busy" @click="submit">S'inscrire</button>
    </div>
  </div>
</template>

<style scoped>
.signup-form {
  margin-top: 10px;
  display: flex;
  flex-direction: column;
  gap: 9px;
  background: var(--paper);
  border-radius: 10px;
  padding: 10px;
}

input[type='text'] {
  padding: 10px 12px;
  border-radius: 8px;
  border: 1.5px solid var(--line);
  font-size: 0.95rem;
}

.checkbox-row {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.85rem;
}

.checkbox-row input {
  width: 17px;
  height: 17px;
}

.row {
  display: flex;
  gap: 8px;
}

.row button {
  flex: 1;
}
</style>
