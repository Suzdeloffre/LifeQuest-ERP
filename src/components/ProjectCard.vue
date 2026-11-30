<script setup lang="ts">
// Carte résumé d'un projet dans la liste principale.
import { computed } from 'vue'
import type { Project } from '@/types'
import { effectiveProgress, formatEuro, remainingToPay } from '@/utils/format'
import StatusBadge from './StatusBadge.vue'
import PriorityBadge from './PriorityBadge.vue'
import EaseStars from './EaseStars.vue'
import ProgressBar from './ProgressBar.vue'

const props = defineProps<{ project: Project }>()
const emit = defineEmits<{ (e: 'open', id: string): void }>()

const progress = computed<number>(() => effectiveProgress(props.project))
const remaining = computed<number>(() => remainingToPay(props.project))
</script>

<template>
  <button
    type="button"
    class="card flex w-full flex-col gap-3 p-4 text-left transition-shadow hover:shadow-md"
    @click="emit('open', project.id)"
  >
    <div class="flex items-start justify-between gap-3">
      <h3 class="font-semibold text-stone-800">{{ project.name }}</h3>
      <StatusBadge :status="project.status" />
    </div>

    <p v-if="project.description" class="line-clamp-2 text-sm text-stone-500">
      {{ project.description }}
    </p>

    <div class="flex flex-wrap items-center gap-2">
      <PriorityBadge :priority="project.priority" />
      <EaseStars :ease="project.ease" />
      <span v-if="remaining > 0" class="ml-auto text-xs font-medium text-stone-500">
        Reste {{ formatEuro(remaining) }}
      </span>
    </div>

    <ProgressBar :value="progress" />
  </button>
</template>
