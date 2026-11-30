<script setup lang="ts">
// Badge coloré de priorité (tons chauds harmonisés).
import { computed } from 'vue'
import { PRIORITY_LABELS, type Priority } from '@/types'

const props = defineProps<{ priority: Priority }>()

const classes = computed<string>(() => {
  switch (props.priority) {
    case 'low':
      return 'bg-stone-100 text-stone-600 ring-stone-500/20'
    case 'medium':
      return 'bg-honey-100 text-amber-800 ring-amber-600/20'
    case 'high':
      return 'bg-brand-100 text-brand-700 ring-brand-600/20'
    case 'critical':
      return 'bg-red-100 text-red-700 ring-red-600/20'
    default:
      return 'bg-stone-100 text-stone-600 ring-stone-500/20'
  }
})
</script>

<template>
  <span
    class="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset"
    :class="classes"
  >
    {{ PRIORITY_LABELS[priority] }}
  </span>
</template>
