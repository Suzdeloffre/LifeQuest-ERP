// ============================================================================
//  Store Pinia du compte bancaire (solde unique de l'utilisateur).
// ============================================================================
import { defineStore } from 'pinia'
import { ref } from 'vue'
import * as dbApi from '@/db/sqlite'
import type { BankAccount } from '@/types'

export const useBankStore = defineStore('bank', () => {
  const account = ref<BankAccount>({ balance: 0, updatedAt: new Date().toISOString() })
  const ready = ref(false)

  /** Charge le solde depuis SQLite. */
  function hydrate(): void {
    account.value = dbApi.loadBank()
    ready.value = true
  }

  /** Met à jour le solde bancaire et persiste. */
  function setBalance(balance: number): void {
    account.value = {
      balance: Number.isFinite(balance) ? balance : 0,
      updatedAt: new Date().toISOString(),
    }
    dbApi.saveBank(account.value)
  }

  /** Remplace le compte (utilisé à l'import JSON). */
  function replace(next: BankAccount): void {
    account.value = next
    dbApi.saveBank(account.value)
  }

  return { account, ready, hydrate, setBalance, replace }
})
