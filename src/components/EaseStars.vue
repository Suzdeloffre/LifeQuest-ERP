<script setup lang="ts">
// Indicateur de facilité sous forme d'étoiles (1 à 5).
import type { Ease } from '@/types'

defineProps<{ ease: Ease }>()
</script>

<template>
  <span class="inline-flex items-center gap-0.5" :title="`Facilité ${ease}/5`">
    <span
      v-for="n in 5"
      :key="n"
      class="text-sm leading-none"
      :class="n <= ease ? 'text-amber-400' : 'text-stone-300'"
      >★</span
    >
  </span>
</template>
