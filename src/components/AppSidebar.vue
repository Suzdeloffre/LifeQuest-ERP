<script setup lang="ts">
// Barre latérale de navigation principale (ambiance cosy / papier).
import { RouterLink } from 'vue-router'

const links = [
  { to: '/projets', label: 'Projets', icon: '🗂️' },
  { to: '/calendrier', label: 'Calendrier', icon: '📅' },
  { to: '/finances', label: 'Finances', icon: '💰' },
  { to: '/parametres', label: 'Paramètres', icon: '⚙️' },
]
</script>

<template>
  <aside
    class="flex w-16 flex-col border-r border-stone-200/70 bg-paper/90 backdrop-blur-sm sm:w-60"
  >
    <div class="flex items-center gap-2 px-3 py-6 sm:px-5">
      <span class="text-2xl">🗂️</span>
      <span class="hidden font-display text-xl font-bold text-brand-700 sm:inline">Life Planner</span>
    </div>

    <nav class="flex flex-1 flex-col gap-1.5 px-2 sm:px-3">
      <RouterLink
        v-for="link in links"
        :key="link.to"
        :to="link.to"
        class="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-stone-600 transition-colors hover:bg-brand-50 hover:text-brand-700"
        active-class="bg-brand-100/80 text-brand-700 shadow-sm"
      >
        <span class="text-lg">{{ link.icon }}</span>
        <span class="hidden sm:inline">{{ link.label }}</span>
      </RouterLink>
    </nav>

    <p class="hidden px-5 py-4 text-xs leading-relaxed text-stone-400 sm:block">
      Vos données restent ici, au chaud&nbsp;🍂<br />
      (SQLite local, navigateur).
    </p>
  </aside>
</template>
