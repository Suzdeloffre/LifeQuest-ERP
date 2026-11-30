<script setup lang="ts">
// Module budget d'un projet : coût estimé + postes de dépenses.
import { computed, ref } from 'vue'
import { useProjectStore } from '@/stores/useProjectStore'
import type { Project } from '@/types'
import { formatEuro, remainingToPay } from '@/utils/format'

const props = defineProps<{ project: Project }>()
const store = useProjectStore()

const newLabel = ref('')
const newAmount = ref<number>(0)

const itemsTotal = computed<number>(() =>
  props.project.budget.items.reduce((sum, i) => sum + i.amount, 0),
)
const remaining = computed<number>(() => remainingToPay(props.project))

function addItem(): void {
  const label = newLabel.value.trim()
  if (!label) return
  store.addBudgetItem(props.project.id, label, Number(newAmount.value) || 0)
  newLabel.value = ''
  newAmount.value = 0
}
</script>

<template>
  <div class="space-y-3">
    <h4 class="text-sm font-semibold text-stone-700">Budget</h4>

    <!-- Coût total estimé -->
    <div>
      <label class="label">Coût total estimé</label>
      <div class="flex items-center gap-2">
        <input
          type="number"
          min="0"
          step="0.01"
          class="input"
          :value="project.budget.totalEstimated"
          @change="store.setBudgetTotal(project.id, Number(($event.target as HTMLInputElement).value))"
        />
        <span class="text-sm text-stone-400">€</span>
      </div>
    </div>

    <!-- Postes de dépenses -->
    <div class="space-y-2">
      <label class="label">Postes de dépenses</label>
      <ul class="space-y-2">
        <li
          v-for="item in project.budget.items"
          :key="item.id"
          class="flex items-center gap-2 rounded-lg border border-stone-200 bg-stone-50 p-2"
        >
          <input
            type="checkbox"
            class="h-4 w-4 rounded border-stone-300 text-green-600"
            :checked="item.done"
            title="Payé ?"
            @change="store.updateBudgetItem(project.id, item.id, { done: ($event.target as HTMLInputElement).checked })"
          />
          <input
            class="min-w-[6rem] flex-1 rounded border-transparent bg-transparent px-1 py-0.5 text-sm hover:border-stone-300 focus:border-brand-400 focus:bg-white focus:outline-none"
            :value="item.label"
            @change="store.updateBudgetItem(project.id, item.id, { label: ($event.target as HTMLInputElement).value })"
          />
          <input
            type="number"
            min="0"
            step="0.01"
            class="w-24 rounded border border-stone-300 px-1 py-0.5 text-right text-sm"
            :value="item.amount"
            @change="store.updateBudgetItem(project.id, item.id, { amount: Number(($event.target as HTMLInputElement).value) || 0 })"
          />
          <span class="text-xs text-stone-400">€</span>
          <button
            type="button"
            class="text-stone-400 hover:text-red-600"
            title="Supprimer"
            @click="store.deleteBudgetItem(project.id, item.id)"
          >
            ✕
          </button>
        </li>
      </ul>

      <!-- Ajout d'un poste -->
      <form class="flex gap-2" @submit.prevent="addItem">
        <input v-model="newLabel" class="input" placeholder="Libellé du poste…" />
        <input v-model.number="newAmount" type="number" min="0" step="0.01" class="input w-28" placeholder="Montant" />
        <button type="submit" class="btn-secondary shrink-0">+ Poste</button>
      </form>
    </div>

    <!-- Synthèse -->
    <dl class="grid grid-cols-2 gap-2 rounded-lg bg-stone-50 p-3 text-sm">
      <dt class="text-stone-500">Total estimé</dt>
      <dd class="text-right font-medium">{{ formatEuro(project.budget.totalEstimated) }}</dd>
      <dt class="text-stone-500">Total des postes</dt>
      <dd class="text-right font-medium">{{ formatEuro(itemsTotal) }}</dd>
      <dt class="text-stone-500">Déjà payé</dt>
      <dd class="text-right font-medium text-green-600">{{ formatEuro(project.budget.paidAmount) }}</dd>
      <dt class="font-semibold text-stone-700">Reste à payer</dt>
      <dd class="text-right font-bold text-orange-600">{{ formatEuro(remaining) }}</dd>
    </dl>
    <p class="text-xs text-stone-400">
      Le « déjà payé » est la somme des postes cochés comme payés.
    </p>
  </div>
</template>
