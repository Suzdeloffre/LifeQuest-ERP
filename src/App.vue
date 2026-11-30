<script setup lang="ts">
// Coquille de l'application : barre latérale de navigation + zone de contenu.
import AppSidebar from '@/components/AppSidebar.vue'
</script>

<template>
  <div class="flex h-full min-h-screen">
    <AppSidebar />
    <main class="flex-1 overflow-y-auto">
      <!-- Les vues sont rendues ici via Vue Router -->
      <RouterView />
    </main>
  </div>
</template>
