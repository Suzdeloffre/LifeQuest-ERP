<script setup lang="ts">
// Vue Finances : enveloppe le tableau de bord financier global.
import FinanceDashboard from '@/components/FinanceDashboard.vue'
</script>

<template>
  <div class="mx-auto max-w-5xl p-4 sm:p-6">
    <header class="mb-6">
      <h1 class="text-2xl font-bold text-stone-800">Finances</h1>
      <p class="text-sm text-stone-500">Vue d'ensemble de votre budget et de vos engagements.</p>
    </header>
    <FinanceDashboard />
  </div>
</template>
