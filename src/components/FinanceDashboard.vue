<script setup lang="ts">
// Tableau de bord financier global.
import { computed, ref, watch } from 'vue'
import { useProjectStore } from '@/stores/useProjectStore'
import { useBankStore } from '@/stores/useBankStore'
import { formatEuro, remainingToPay } from '@/utils/format'
import {
  isActive,
  monthlyEstimate,
  remainingAvailable,
  totalEngaged,
} from '@/utils/finance'

const projectStore = useProjectStore()
const bankStore = useBankStore()

// Champ d'édition local du solde, synchronisé avec le store.
const balanceInput = ref<number>(bankStore.account.balance)
watch(
  () => bankStore.account.balance,
  (v) => (balanceInput.value = v),
)

function saveBalance(): void {
  bankStore.setBalance(Number(balanceInput.value) || 0)
}

const engaged = computed<number>(() => totalEngaged(projectStore.projects))
const available = computed<number>(() =>
  remainingAvailable(bankStore.account.balance, projectStore.projects),
)
const monthly = computed<number>(() => monthlyEstimate(projectStore.projects))
const insufficient = computed<boolean>(() => available.value < 0)

// Projets actifs avec reste à payer > 0, pour le détail.
const activeProjects = computed(() =>
  projectStore.projects
    .filter((p) => isActive(p) && remainingToPay(p) > 0)
    .sort((a, b) => remainingToPay(b) - remainingToPay(a)),
)
</script>

<template>
  <div class="space-y-6">
    <!-- Saisie du solde -->
    <div class="card p-5">
      <label class="label">Mon solde bancaire actuel</label>
      <div class="flex items-center gap-2">
        <input
          v-model.number="balanceInput"
          type="number"
          step="0.01"
          class="input max-w-xs text-lg font-semibold"
          @change="saveBalance"
        />
        <span class="text-stone-400">€</span>
      </div>
    </div>

    <!-- Cartes de synthèse -->
    <div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
      <div class="card p-5">
        <p class="text-xs font-semibold uppercase text-stone-500">Total engagé</p>
        <p class="mt-1 text-2xl font-bold text-orange-600">{{ formatEuro(engaged) }}</p>
        <p class="mt-1 text-xs text-stone-400">Restes à payer des projets actifs</p>
      </div>

      <div class="card p-5" :class="insufficient ? 'ring-2 ring-red-400' : ''">
        <p class="text-xs font-semibold uppercase text-stone-500">Argent restant disponible</p>
        <p class="mt-1 text-2xl font-bold" :class="insufficient ? 'text-red-600' : 'text-green-600'">
          {{ formatEuro(available) }}
        </p>
        <p v-if="insufficient" class="mt-1 text-xs font-medium text-red-500">
          ⚠️ Solde insuffisant pour couvrir vos engagements.
        </p>
        <p v-else class="mt-1 text-xs text-stone-400">Solde − total engagé</p>
      </div>

      <div class="card p-5">
        <p class="text-xs font-semibold uppercase text-stone-500">Coût mensuel estimé</p>
        <p class="mt-1 text-2xl font-bold text-brand-600">{{ formatEuro(monthly) }}</p>
        <p class="mt-1 text-xs text-stone-400">Réparti selon les dates d'événements</p>
      </div>
    </div>

    <!-- Détail par projet -->
    <div class="card overflow-hidden">
      <h3 class="border-b border-stone-200 px-5 py-3 text-sm font-semibold text-stone-700">
        Détail des engagements par projet
      </h3>
      <table v-if="activeProjects.length > 0" class="w-full text-sm">
        <thead class="bg-stone-50 text-left text-xs uppercase text-stone-500">
          <tr>
            <th class="px-5 py-2 font-semibold">Projet</th>
            <th class="px-5 py-2 text-right font-semibold">Estimé</th>
            <th class="px-5 py-2 text-right font-semibold">Payé</th>
            <th class="px-5 py-2 text-right font-semibold">Reste</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-stone-100">
          <tr v-for="p in activeProjects" :key="p.id">
            <td class="px-5 py-2 font-medium text-stone-700">{{ p.name }}</td>
            <td class="px-5 py-2 text-right text-stone-500">{{ formatEuro(p.budget.totalEstimated) }}</td>
            <td class="px-5 py-2 text-right text-green-600">{{ formatEuro(p.budget.paidAmount) }}</td>
            <td class="px-5 py-2 text-right font-semibold text-orange-600">{{ formatEuro(remainingToPay(p)) }}</td>
          </tr>
        </tbody>
        <tfoot class="border-t-2 border-stone-200 bg-stone-50 font-semibold">
          <tr>
            <td class="px-5 py-2" colspan="3">Total engagé</td>
            <td class="px-5 py-2 text-right text-orange-700">{{ formatEuro(engaged) }}</td>
          </tr>
        </tfoot>
      </table>
      <p v-else class="px-5 py-6 text-center text-sm text-stone-400">
        Aucun engagement en cours. 🎉
      </p>
    </div>
  </div>
</template>
