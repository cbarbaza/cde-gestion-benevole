<template>
  <div class="legend">
    <span
      ><span class="dot" style="background: var(--ok)"></span>Ouverture validée (2+, dont 1
      confirmé·e)</span
    >
    <span><span class="dot" style="background: var(--warn)"></span>Il manque du monde</span>
    <span><span class="dot" style="background: var(--danger)"></span>Aucun·e inscrit·e</span>
    <span>🌱 Novice</span>
  </div>
</template>

<style scoped>
.legend {
  display: flex;
  gap: 14px;
  flex-wrap: wrap;
  padding: 12px 18px;
  font-size: 0.74rem;
  color: var(--ink-soft);
}

.legend > span {
  display: inline-flex;
  align-items: center;
  gap: 5px;
}

.dot {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  display: inline-block;
}
</style>
