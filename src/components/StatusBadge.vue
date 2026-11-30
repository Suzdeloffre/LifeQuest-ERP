<script setup lang="ts">
// Badge coloré du statut d'un projet (tons chauds harmonisés).
import { computed } from 'vue'
import { STATUS_LABELS, type ProjectStatus } from '@/types'

const props = defineProps<{ status: ProjectStatus }>()

const classes = computed<string>(() => {
  switch (props.status) {
    case 'todo':
      // À faire → bleu-gris doux
      return 'bg-sky-100 text-sky-800 ring-sky-700/15'
    case 'done_to_redo':
      // Fait, à refaire → ocre / miel
      return 'bg-honey-100 text-amber-800 ring-amber-700/20'
    case 'done':
      // Fait → vert sauge
      return 'bg-sage-100 text-sage-700 ring-sage-600/20'
    default:
      return 'bg-stone-100 text-stone-700 ring-stone-600/20'
  }
})
</script>

<template>
  <span
    class="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset"
    :class="classes"
  >
    {{ STATUS_LABELS[status] }}
  </span>
</template>
