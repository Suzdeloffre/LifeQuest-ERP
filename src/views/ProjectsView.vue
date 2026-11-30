<script setup lang="ts">
// Vue principale : liste des projets groupés par première lettre (A→Z).
import { computed, ref } from 'vue'
import { useProjectStore } from '@/stores/useProjectStore'
import { firstLetter } from '@/utils/format'
import type { Project } from '@/types'
import AlphaGroup from '@/components/AlphaGroup.vue'
import ProjectDetail from '@/components/ProjectDetail.vue'

const store = useProjectStore()
const openId = ref<string | null>(null)

// Regroupe les projets (déjà triés A→Z) par première lettre.
const groups = computed<{ letter: string; projects: Project[] }[]>(() => {
  const map = new Map<string, Project[]>()
  for (const p of store.sortedProjects) {
    const letter = firstLetter(p.name)
    if (!map.has(letter)) map.set(letter, [])
    map.get(letter)!.push(p)
  }
  return [...map.entries()]
    .sort((a, b) => a[0].localeCompare(b[0], 'fr'))
    .map(([letter, projects]) => ({ letter, projects }))
})

function addProject(): void {
  const name = window.prompt('Nom du nouveau projet ?')
  if (name === null) return
  const project = store.createProject(name)
  openId.value = project.id
}
</script>

<template>
  <div class="mx-auto max-w-6xl p-4 sm:p-6">
    <header class="mb-6 flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-bold text-stone-800">Projets</h1>
        <p class="text-sm text-stone-500">{{ store.projects.length }} projet(s)</p>
      </div>
      <button type="button" class="btn-primary" @click="addProject">+ Nouveau projet</button>
    </header>

    <div v-if="groups.length > 0" class="space-y-8">
      <AlphaGroup
        v-for="group in groups"
        :key="group.letter"
        :letter="group.letter"
        :projects="group.projects"
        @open="openId = $event"
      />
    </div>

    <div v-else class="card flex flex-col items-center gap-3 p-12 text-center">
      <span class="text-4xl">🗂️</span>
      <p class="text-stone-500">Aucun projet pour l'instant.</p>
      <button type="button" class="btn-primary" @click="addProject">Créer mon premier projet</button>
    </div>

    <ProjectDetail v-if="openId" :project-id="openId" @close="openId = null" />
  </div>
</template>
