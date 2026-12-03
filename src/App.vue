<script setup lang="ts">
import { RouterView } from 'vue-router'
</script>

<template>
  <RouterView />
  <div class="app-footer">Fait avec soin pour l'équipe de bénévoles 🌿</div>
</template>

<style scoped>
.app-footer {
  text-align: center;
  color: var(--ink-soft);
  font-size: 0.7rem;
  padding: 22px 18px 0 18px;
}
</style>
