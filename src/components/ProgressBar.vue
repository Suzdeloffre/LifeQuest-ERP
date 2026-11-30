<script setup lang="ts">
// Barre de progression 0–100 % (tons chauds).
import { computed } from 'vue'

const props = defineProps<{ value: number }>()

const clamped = computed<number>(() => Math.min(100, Math.max(0, Math.round(props.value))))

const barColor = computed<string>(() => {
  if (clamped.value >= 100) return 'bg-sage-500'
  if (clamped.value >= 50) return 'bg-brand-500'
  return 'bg-brand-400'
})
</script>

<template>
  <div class="flex items-center gap-2">
    <div class="h-2 flex-1 overflow-hidden rounded-full bg-stone-200/80">
      <div
        class="h-full rounded-full transition-all duration-300"
        :class="barColor"
        :style="{ width: clamped + '%' }"
      />
    </div>
    <span class="w-9 text-right text-xs font-semibold tabular-nums text-stone-500">{{ clamped }}%</span>
  </div>
</template>
