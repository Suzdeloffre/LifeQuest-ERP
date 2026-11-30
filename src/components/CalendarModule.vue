<script setup lang="ts">
// Module calendrier d'un projet : liste des événements (label + date + note).
import { computed, ref } from 'vue'
import { useProjectStore } from '@/stores/useProjectStore'
import type { Project } from '@/types'
import { format, parseISO } from 'date-fns'
import { fr } from 'date-fns/locale'

const props = defineProps<{ project: Project }>()
const store = useProjectStore()

const newLabel = ref('')
const newDate = ref<string>(format(new Date(), 'yyyy-MM-dd'))
const newNote = ref('')

const sortedEvents = computed(() =>
  [...props.project.events].sort((a, b) => a.date.localeCompare(b.date)),
)

function addEvent(): void {
  const label = newLabel.value.trim()
  if (!label || !newDate.value) return
  store.addEvent(props.project.id, label, newDate.value, newNote.value)
  newLabel.value = ''
  newNote.value = ''
}

function pretty(date: string): string {
  return format(parseISO(date), 'EEEE d MMMM yyyy', { locale: fr })
}
</script>

<template>
  <div class="space-y-3">
    <h4 class="text-sm font-semibold text-stone-700">Événements</h4>

    <ul class="space-y-2">
      <li
        v-for="event in sortedEvents"
        :key="event.id"
        class="flex items-start gap-2 rounded-lg border border-stone-200 bg-stone-50 p-2"
      >
        <span class="mt-0.5 text-lg">📌</span>
        <div class="flex-1">
          <p class="text-sm font-medium text-stone-700">{{ event.label }}</p>
          <p class="text-xs capitalize text-stone-500">{{ pretty(event.date) }}</p>
          <p v-if="event.note" class="text-xs italic text-stone-400">{{ event.note }}</p>
        </div>
        <button
          type="button"
          class="text-stone-400 hover:text-red-600"
          title="Supprimer"
          @click="store.deleteEvent(project.id, event.id)"
        >
          ✕
        </button>
      </li>
    </ul>

    <p v-if="project.events.length === 0" class="text-sm text-stone-400">Aucun événement.</p>

    <!-- Ajout -->
    <form class="space-y-2 rounded-lg bg-stone-50 p-3" @submit.prevent="addEvent">
      <input v-model="newLabel" class="input" placeholder="Intitulé de l'événement…" />
      <div class="flex gap-2">
        <input v-model="newDate" type="date" class="input" />
        <button type="submit" class="btn-primary shrink-0">Ajouter</button>
      </div>
      <input v-model="newNote" class="input" placeholder="Note (optionnelle)…" />
    </form>
  </div>
</template>
