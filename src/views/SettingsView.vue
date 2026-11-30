<script setup lang="ts">
// Vue Paramètres : export JSON, import JSON (avec confirmation) et reset.
import { ref } from 'vue'
import { useProjectStore } from '@/stores/useProjectStore'
import { useBankStore } from '@/stores/useBankStore'
import { downloadExport, parseImport } from '@/utils/io'
import { resetDatabase } from '@/db/sqlite'

const projectStore = useProjectStore()
const bankStore = useBankStore()

const fileInput = ref<HTMLInputElement | null>(null)
const message = ref<{ kind: 'ok' | 'error'; text: string } | null>(null)

function exportJson(): void {
  downloadExport(projectStore.projects, bankStore.account)
  flash('ok', 'Export téléchargé.')
}

function pickFile(): void {
  fileInput.value?.click()
}

async function onFileSelected(event: Event): Promise<void> {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return
  try {
    const text = await file.text()
    const data = parseImport(text)
    if (
      !window.confirm(
        `Importer ${data.projects.length} projet(s) ?\nCela REMPLACERA toutes les données actuelles.`,
      )
    ) {
      input.value = ''
      return
    }
    projectStore.replaceAll(data.projects)
    bankStore.replace(data.bank)
    flash('ok', `Import réussi : ${data.projects.length} projet(s).`)
  } catch (err) {
    flash('error', `Échec de l'import : ${err instanceof Error ? err.message : 'erreur inconnue'}`)
  } finally {
    input.value = ''
  }
}

function resetAll(): void {
  if (!window.confirm('Réinitialiser TOUTES les données ? Cette action est irréversible.')) return
  resetDatabase()
  projectStore.hydrate()
  bankStore.hydrate()
  flash('ok', 'Données réinitialisées.')
}

function flash(kind: 'ok' | 'error', text: string): void {
  message.value = { kind, text }
  window.setTimeout(() => (message.value = null), 4000)
}
</script>

<template>
  <div class="mx-auto max-w-3xl p-4 sm:p-6">
    <header class="mb-6">
      <h1 class="text-2xl font-bold text-stone-800">Paramètres</h1>
      <p class="text-sm text-stone-500">Sauvegarde et restauration de vos données.</p>
    </header>

    <div
      v-if="message"
      class="mb-4 rounded-lg px-4 py-3 text-sm font-medium"
      :class="message.kind === 'ok' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'"
    >
      {{ message.text }}
    </div>

    <div class="space-y-4">
      <!-- Export -->
      <div class="card flex items-center justify-between p-5">
        <div>
          <h3 class="font-semibold text-stone-700">Exporter les données</h3>
          <p class="text-sm text-stone-500">Télécharge un fichier <code>lifeplan-export-AAAA-MM-JJ.json</code>.</p>
        </div>
        <button type="button" class="btn-primary" @click="exportJson">Exporter JSON</button>
      </div>

      <!-- Import -->
      <div class="card flex items-center justify-between p-5">
        <div>
          <h3 class="font-semibold text-stone-700">Importer des données</h3>
          <p class="text-sm text-stone-500">Remplace les données actuelles (confirmation demandée).</p>
        </div>
        <button type="button" class="btn-secondary" @click="pickFile">Importer JSON</button>
        <input
          ref="fileInput"
          type="file"
          accept="application/json,.json"
          class="hidden"
          @change="onFileSelected"
        />
      </div>

      <!-- Reset -->
      <div class="card flex items-center justify-between border-red-200 p-5">
        <div>
          <h3 class="font-semibold text-red-700">Réinitialiser</h3>
          <p class="text-sm text-stone-500">Efface tous les projets et remet le solde à zéro.</p>
        </div>
        <button type="button" class="btn-danger" @click="resetAll">Tout réinitialiser</button>
      </div>
    </div>

    <section class="mt-8 rounded-lg bg-stone-50 p-4 text-xs text-stone-500">
      <h4 class="mb-1 font-semibold text-stone-600">Format du fichier JSON</h4>
      <p>
        Le fichier exporté contient un objet avec : <code>version</code>, <code>exportedAt</code>,
        <code>projects</code> (tableau de projets complets avec budget, sous-tâches et événements)
        et <code>bank</code> (solde + date de mise à jour). Les données sont stockées localement
        dans une base SQLite (WebAssembly) persistée dans le navigateur.
      </p>
    </section>
  </div>
</template>
