// Fonctions utilitaires de formatage et de calcul, partagées par les vues.
import type { Project, SubTodo } from '@/types'

/** Formate un montant en euros (locale FR). */
export function formatEuro(amount: number): string {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: 2,
  }).format(amount)
}

/** Première lettre (majuscule) d'un nom, ou '#' si non alphabétique. */
export function firstLetter(name: string): string {
  const c = name.trim().charAt(0).toUpperCase()
  return /[A-ZÀ-Ý]/.test(c) ? c : '#'
}

/** Reste à payer d'un projet = total estimé - montant déjà payé (jamais < 0). */
export function remainingToPay(project: Project): number {
  return Math.max(0, project.budget.totalEstimated - project.budget.paidAmount)
}

/** Progression calculée depuis les sous-tâches cochées (0–100). */
export function progressFromTodos(todos: SubTodo[]): number {
  if (todos.length === 0) return 0
  const done = todos.filter((t) => t.done).length
  return Math.round((done / todos.length) * 100)
}

/** Progression effective d'un projet (auto ou manuelle selon le toggle). */
export function effectiveProgress(project: Project): number {
  return project.autoProgress ? progressFromTodos(project.todos) : project.progress
}
