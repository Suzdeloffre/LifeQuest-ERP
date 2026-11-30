// Calculs financiers globaux (tableau de bord Finances).
import type { Project } from '@/types'
import { remainingToPay } from './format'
import { differenceInCalendarMonths, parseISO } from 'date-fns'

/** Un projet est « actif » tant qu'il n'est pas marqué 'done'. */
export function isActive(project: Project): boolean {
  return project.status !== 'done'
}

/** Total engagé = somme des restes à payer de tous les projets actifs. */
export function totalEngaged(projects: Project[]): number {
  return projects.filter(isActive).reduce((sum, p) => sum + remainingToPay(p), 0)
}

/** Argent restant disponible = solde bancaire - total engagé. */
export function remainingAvailable(balance: number, projects: Project[]): number {
  return balance - totalEngaged(projects)
}

/**
 * Coût mensuel estimé : on répartit le reste à payer d'un projet sur le
 * nombre de mois qui le séparent de son dernier événement daté. Sans
 * événement, le reste est imputé au mois courant.
 */
export function monthlyEstimate(projects: Project[]): number {
  const now = new Date()
  let total = 0
  for (const p of projects.filter(isActive)) {
    const remaining = remainingToPay(p)
    if (remaining === 0) continue
    const dates = p.events.map((e) => parseISO(e.date)).filter((d) => !isNaN(d.getTime()))
    if (dates.length === 0) {
      total += remaining
      continue
    }
    const lastDate = dates.reduce((a, b) => (a > b ? a : b))
    const months = Math.max(1, differenceInCalendarMonths(lastDate, now) + 1)
    total += remaining / months
  }
  return total
}
