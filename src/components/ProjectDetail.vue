<script setup lang="ts">
// Panneau latéral de détail/édition d'un projet.
import { computed } from 'vue'
import { useProjectStore } from '@/stores/useProjectStore'
import {
  EASE_VALUES,
  PRIORITY_LABELS,
  PRIORITY_ORDER,
  STATUS_LABELS,
  STATUS_ORDER,
  type Ease,
  type Priority,
  type ProjectStatus,
} from '@/types'
import SubTodoList from './SubTodoList.vue'
import BudgetModule from './BudgetModule.vue'
import CalendarModule from './CalendarModule.vue'

const props = defineProps<{ projectId: string }>()
const emit = defineEmits<{ (e: 'close'): void }>()

const store = useProjectStore()
const project = computed(() => store.getById(props.projectId))

// Le commentaire n'est pertinent que pour les statuts « fait » / « à refaire ».
const showComment = computed(
  () => project.value?.status === 'done_to_redo' || project.value?.status === 'done',
)

function update<K extends keyof NonNullable<typeof project.value>>(
  key: K,
  value: NonNullable<typeof project.value>[K],
): void {
  if (!project.value) return
  store.updateProject(project.value.id, { [key]: value })
}

function confirmDelete(): void {
  if (!project.value) return
  if (window.confirm(`Supprimer définitivement le projet « ${project.value.name} » ?`)) {
    store.deleteProject(project.value.id)
    emit('close')
  }
}
</script>

<template>
  <!-- Overlay + panneau latéral -->
  <div class="fixed inset-0 z-40 flex justify-end">
    <div class="absolute inset-0 bg-stone-900/40" @click="emit('close')" />

    <aside
      v-if="project"
      class="relative z-50 flex h-full w-full max-w-xl flex-col overflow-y-auto bg-white shadow-2xl"
    >
      <!-- En-tête -->
      <header class="sticky top-0 z-10 flex items-center justify-between border-b border-stone-200 bg-white px-5 py-4">
        <h2 class="text-lg font-bold text-stone-800">Détail du projet</h2>
        <button type="button" class="btn-secondary" @click="emit('close')">Fermer ✕</button>
      </header>

      <div class="space-y-6 p-5">
        <!-- Champs principaux -->
        <section class="space-y-3">
          <div>
            <label class="label">Nom</label>
            <input
              class="input"
              :value="project.name"
              @change="update('name', ($event.target as HTMLInputElement).value)"
            />
          </div>

          <div>
            <label class="label">Description</label>
            <textarea
              class="input"
              rows="2"
              :value="project.description"
              @change="update('description', ($event.target as HTMLTextAreaElement).value)"
            />
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="label">Statut</label>
              <select
                class="input"
                :value="project.status"
                @change="update('status', ($event.target as HTMLSelectElement).value as ProjectStatus)"
              >
                <option v-for="s in STATUS_ORDER" :key="s" :value="s">{{ STATUS_LABELS[s] }}</option>
              </select>
            </div>
            <div>
              <label class="label">Priorité</label>
              <select
                class="input"
                :value="project.priority"
                @change="update('priority', ($event.target as HTMLSelectElement).value as Priority)"
              >
                <option v-for="p in PRIORITY_ORDER" :key="p" :value="p">{{ PRIORITY_LABELS[p] }}</option>
              </select>
            </div>
          </div>

          <div>
            <label class="label">Facilité (1 = très difficile, 5 = très facile)</label>
            <select
              class="input"
              :value="project.ease"
              @change="update('ease', Number(($event.target as HTMLSelectElement).value) as Ease)"
            >
              <option v-for="e in EASE_VALUES" :key="e" :value="e">{{ e }} / 5</option>
            </select>
          </div>

          <!-- Commentaire conditionnel -->
          <div v-if="showComment">
            <label class="label">Commentaire</label>
            <textarea
              class="input"
              rows="2"
              placeholder="Pourquoi est-ce à refaire ? Bilan…"
              :value="project.comment"
              @change="update('comment', ($event.target as HTMLTextAreaElement).value)"
            />
          </div>
        </section>

        <!-- Progression -->
        <section class="space-y-2 border-t border-stone-100 pt-4">
          <div class="flex items-center justify-between">
            <label class="label mb-0">Progression</label>
            <label class="flex items-center gap-2 text-xs text-stone-500">
              <input
                type="checkbox"
                class="h-4 w-4 rounded border-stone-300 text-brand-600"
                :checked="project.autoProgress"
                @change="update('autoProgress', ($event.target as HTMLInputElement).checked)"
              />
              Calcul auto via sous-tâches
            </label>
          </div>
          <div class="flex items-center gap-3">
            <input
              type="range"
              min="0"
              max="100"
              class="flex-1 accent-brand-600 disabled:opacity-50"
              :value="project.progress"
              :disabled="project.autoProgress"
              @input="update('progress', Number(($event.target as HTMLInputElement).value))"
            />
            <span class="w-12 text-right text-sm font-semibold tabular-nums">{{ project.progress }}%</span>
          </div>
        </section>

        <!-- Modules -->
        <section class="border-t border-stone-100 pt-4">
          <SubTodoList :project="project" />
        </section>
        <section class="border-t border-stone-100 pt-4">
          <BudgetModule :project="project" />
        </section>
        <section class="border-t border-stone-100 pt-4">
          <CalendarModule :project="project" />
        </section>

        <!-- Suppression -->
        <section class="border-t border-stone-100 pt-4">
          <button type="button" class="btn-danger" @click="confirmDelete">Supprimer le projet</button>
        </section>
      </div>
    </aside>
  </div>
</template>
