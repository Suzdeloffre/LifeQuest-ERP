<script setup lang="ts">
// Groupe de projets partageant la même première lettre.
// Accordéon repliable/dépliable (déplié par défaut).
import { ref } from 'vue'
import type { Project } from '@/types'
import ProjectCard from './ProjectCard.vue'

defineProps<{ letter: string; projects: Project[] }>()
const emit = defineEmits<{ (e: 'open', id: string): void }>()

const open = ref(true)
</script>

<template>
  <section>
    <button
      type="button"
      class="group mb-4 flex w-full items-center gap-3 border-b border-brand-200/60 pb-1.5 text-left"
      @click="open = !open"
    >
      <span class="font-display text-4xl font-bold text-brand-600">{{ letter }}</span>
      <span class="rounded-full bg-brand-50 px-2 py-0.5 text-xs font-semibold text-brand-700">{{ projects.length }}</span>
      <span class="ml-auto text-stone-400 transition-transform" :class="{ 'rotate-90': open }">
        ▶
      </span>
    </button>

    <div v-show="open" class="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
      <ProjectCard
        v-for="project in projects"
        :key="project.id"
        :project="project"
        @open="emit('open', $event)"
      />
    </div>
  </section>
</template>
