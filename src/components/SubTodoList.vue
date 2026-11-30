<script setup lang="ts">
// Module de gestion des sous-tâches d'un projet.
// Ajout / suppression / édition + réorganisation par drag & drop natif.
import { ref } from 'vue'
import { useProjectStore } from '@/stores/useProjectStore'
import { EASE_VALUES, PRIORITY_LABELS, PRIORITY_ORDER, type Ease, type Priority } from '@/types'
import type { Project } from '@/types'
import { progressFromTodos } from '@/utils/format'

const props = defineProps<{ project: Project }>()
const store = useProjectStore()

const newLabel = ref('')
const dragIndex = ref<number | null>(null)

function add(): void {
  const label = newLabel.value.trim()
  if (!label) return
  store.addSubTodo(props.project.id, label)
  newLabel.value = ''
}

function onDragStart(index: number): void {
  dragIndex.value = index
}

function onDrop(index: number): void {
  if (dragIndex.value === null || dragIndex.value === index) return
  store.moveSubTodo(props.project.id, dragIndex.value, index)
  dragIndex.value = null
}
</script>

<template>
  <div class="space-y-3">
    <div class="flex items-center justify-between">
      <h4 class="text-sm font-semibold text-stone-700">
        Sous-tâches
        <span class="font-normal text-stone-400">
          ({{ progressFromTodos(project.todos) }}% complété)
        </span>
      </h4>
    </div>

    <!-- Ajout -->
    <form class="flex gap-2" @submit.prevent="add">
      <input v-model="newLabel" class="input" placeholder="Nouvelle sous-tâche…" />
      <button type="submit" class="btn-primary shrink-0">Ajouter</button>
    </form>

    <!-- Liste -->
    <ul class="space-y-2">
      <li
        v-for="(todo, index) in project.todos"
        :key="todo.id"
        draggable="true"
        class="flex flex-wrap items-center gap-2 rounded-lg border border-stone-200 bg-stone-50 p-2"
        :class="{ 'opacity-50': dragIndex === index }"
        @dragstart="onDragStart(index)"
        @dragover.prevent
        @drop="onDrop(index)"
      >
        <span class="cursor-grab text-stone-400" title="Glisser pour réordonner">⠿</span>

        <input
          type="checkbox"
          class="h-4 w-4 rounded border-stone-300 text-brand-600"
          :checked="todo.done"
          @change="store.updateSubTodo(project.id, todo.id, { done: ($event.target as HTMLInputElement).checked })"
        />

        <input
          class="min-w-[8rem] flex-1 rounded border-transparent bg-transparent px-1 py-0.5 text-sm hover:border-stone-300 focus:border-brand-400 focus:bg-white focus:outline-none"
          :class="{ 'text-stone-400 line-through': todo.done }"
          :value="todo.label"
          @change="store.updateSubTodo(project.id, todo.id, { label: ($event.target as HTMLInputElement).value })"
        />

        <select
          class="rounded border border-stone-300 bg-white px-1 py-0.5 text-xs"
          :value="todo.ease"
          @change="store.updateSubTodo(project.id, todo.id, { ease: Number(($event.target as HTMLSelectElement).value) as Ease })"
        >
          <option v-for="e in EASE_VALUES" :key="e" :value="e">Facilité {{ e }}</option>
        </select>

        <select
          class="rounded border border-stone-300 bg-white px-1 py-0.5 text-xs"
          :value="todo.priority"
          @change="store.updateSubTodo(project.id, todo.id, { priority: ($event.target as HTMLSelectElement).value as Priority })"
        >
          <option v-for="p in PRIORITY_ORDER" :key="p" :value="p">{{ PRIORITY_LABELS[p] }}</option>
        </select>

        <button
          type="button"
          class="text-stone-400 hover:text-red-600"
          title="Supprimer"
          @click="store.deleteSubTodo(project.id, todo.id)"
        >
          ✕
        </button>
      </li>
    </ul>

    <p v-if="project.todos.length === 0" class="text-sm text-stone-400">
      Aucune sous-tâche pour l'instant.
    </p>
  </div>
</template>
