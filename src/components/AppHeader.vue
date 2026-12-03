<script setup lang="ts">
import { ref } from 'vue'

defineEmits<{ toggleAdd: [] }>()

const copied = ref(false)

async function copyLink() {
  try {
    await navigator.clipboard.writeText(window.location.href)
  } catch {
    return // clipboard refused: nothing to confirm (same as the legacy page)
  }
  copied.value = true
  setTimeout(() => (copied.value = false), 1800)
}
</script>

<template>
  <header>
    <div class="eyebrow">Bénévoles</div>
    <h1>Les permanences</h1>
    <div class="header-actions">
      <button class="pill-btn" :class="{ copied }" @click="copyLink">
        {{ copied ? '✓ Lien copié' : '🔗 Copier le lien' }}
      </button>
      <button class="pill-btn" @click="$emit('toggleAdd')">＋ Ajouter une date</button>
    </div>
  </header>
</template>

<style scoped>
header {
  padding: 22px 18px 14px 18px;
  border-bottom: 1px solid var(--line);
  position: sticky;
  top: 0;
  background: var(--paper);
  z-index: 5;
}

.eyebrow {
  font-size: 0.72rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--gold);
  font-weight: 700;
  margin-bottom: 4px;
}

h1 {
  font-family: Georgia, 'Iowan Old Style', 'Palatino Linotype', serif;
  margin: 0 0 10px 0;
  font-size: 1.35rem;
}

.header-actions {
  display: flex;
  gap: 8px;
}

.pill-btn {
  flex: 1;
  background: var(--card);
  border: 1.5px solid var(--line);
  border-radius: 10px;
  padding: 9px 10px;
  font-size: 0.82rem;
  font-weight: 600;
  color: var(--ink);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
}

.pill-btn:active {
  background: var(--line);
}

.pill-btn.copied {
  background: var(--ok-bg);
  border-color: var(--ok);
  color: var(--ok);
}
</style>
