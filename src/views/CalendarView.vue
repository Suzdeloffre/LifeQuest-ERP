<script setup lang="ts">
// Vue calendrier mensuelle globale : tous les événements de tous les projets.
// Chaque événement est cliquable pour ouvrir le projet associé.
import { computed, ref } from 'vue'
import { useProjectStore } from '@/stores/useProjectStore'
import ProjectDetail from '@/components/ProjectDetail.vue'
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  parseISO,
  startOfMonth,
  startOfWeek,
} from 'date-fns'
import { fr } from 'date-fns/locale'

interface DayEvent {
  projectId: string
  projectName: string
  label: string
  note?: string
}

const store = useProjectStore()
const cursor = ref<Date>(new Date())
const openId = ref<string | null>(null)

const weekDays = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim']

// Tous les événements aplatis avec le nom de leur projet.
const allEvents = computed<(DayEvent & { date: Date })[]>(() => {
  const out: (DayEvent & { date: Date })[] = []
  for (const p of store.projects) {
    for (const e of p.events) {
      out.push({
        projectId: p.id,
        projectName: p.name,
        label: e.label,
        note: e.note,
        date: parseISO(e.date),
      })
    }
  }
  return out
})

// Grille de jours (semaines complètes lun→dim) couvrant le mois courant.
const days = computed<Date[]>(() => {
  const start = startOfWeek(startOfMonth(cursor.value), { weekStartsOn: 1 })
  const end = endOfWeek(endOfMonth(cursor.value), { weekStartsOn: 1 })
  return eachDayOfInterval({ start, end })
})

function eventsOn(day: Date): DayEvent[] {
  return allEvents.value.filter((e) => isSameDay(e.date, day))
}

const monthLabel = computed(() => format(cursor.value, 'MMMM yyyy', { locale: fr }))

function prevMonth(): void {
  cursor.value = addMonths(cursor.value, -1)
}
function nextMonth(): void {
  cursor.value = addMonths(cursor.value, 1)
}
function today(): void {
  cursor.value = new Date()
}
</script>

<template>
  <div class="mx-auto max-w-6xl p-4 sm:p-6">
    <header class="mb-6 flex flex-wrap items-center justify-between gap-3">
      <h1 class="text-2xl font-bold capitalize text-stone-800">{{ monthLabel }}</h1>
      <div class="flex gap-2">
        <button type="button" class="btn-secondary" @click="prevMonth">‹</button>
        <button type="button" class="btn-secondary" @click="today">Aujourd'hui</button>
        <button type="button" class="btn-secondary" @click="nextMonth">›</button>
      </div>
    </header>

    <div class="card overflow-hidden">
      <!-- En-têtes des jours -->
      <div class="grid grid-cols-7 border-b border-stone-200 bg-stone-50">
        <div
          v-for="d in weekDays"
          :key="d"
          class="px-2 py-2 text-center text-xs font-semibold uppercase text-stone-500"
        >
          {{ d }}
        </div>
      </div>

      <!-- Grille des jours -->
      <div class="grid grid-cols-7">
        <div
          v-for="day in days"
          :key="day.toISOString()"
          class="min-h-[6rem] border-b border-r border-stone-100 p-1.5"
          :class="{
            'bg-stone-50 text-stone-300': !isSameMonth(day, cursor),
            'bg-brand-50/50': isSameDay(day, new Date()),
          }"
        >
          <div class="mb-1 text-right text-xs font-medium" :class="isSameDay(day, new Date()) ? 'text-brand-600' : 'text-stone-400'">
            {{ format(day, 'd') }}
          </div>
          <button
            v-for="(ev, i) in eventsOn(day)"
            :key="i"
            type="button"
            class="mb-1 block w-full truncate rounded bg-brand-100 px-1.5 py-0.5 text-left text-xs font-medium text-brand-700 hover:bg-brand-200"
            :title="`${ev.label} — ${ev.projectName}${ev.note ? ' · ' + ev.note : ''}`"
            @click="openId = ev.projectId"
          >
            {{ ev.label }}
          </button>
        </div>
      </div>
    </div>

    <p class="mt-3 text-xs text-stone-400">
      Cliquez sur un événement pour ouvrir le projet associé.
    </p>

    <ProjectDetail v-if="openId" :project-id="openId" @close="openId = null" />
  </div>
</template>
