// Import / export des données au format JSON (lisible et documenté).
import type { BankAccount, LifePlanExport, Project } from '@/types'
import { format } from 'date-fns'

export const EXPORT_VERSION = 1

/** Construit l'objet d'export à partir de l'état courant. */
export function buildExport(projects: Project[], bank: BankAccount): LifePlanExport {
  return {
    version: EXPORT_VERSION,
    exportedAt: new Date().toISOString(),
    projects,
    bank,
  }
}

/** Déclenche le téléchargement d'un fichier lifeplan-export-YYYY-MM-DD.json. */
export function downloadExport(projects: Project[], bank: BankAccount): void {
  const payload = buildExport(projects, bank)
  const json = JSON.stringify(payload, null, 2)
  const blob = new Blob([json], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `lifeplan-export-${format(new Date(), 'yyyy-MM-dd')}.json`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

/**
 * Valide et parse un contenu JSON importé. Lève une erreur explicite si le
 * format est invalide. (Validation structurelle minimale mais sûre.)
 */
export function parseImport(raw: string): LifePlanExport {
  const data = JSON.parse(raw) as unknown
  if (typeof data !== 'object' || data === null) {
    throw new Error('Fichier invalide : racine JSON inattendue.')
  }
  const obj = data as Record<string, unknown>
  if (!Array.isArray(obj.projects)) {
    throw new Error('Fichier invalide : champ "projects" manquant ou incorrect.')
  }
  if (typeof obj.bank !== 'object' || obj.bank === null) {
    throw new Error('Fichier invalide : champ "bank" manquant.')
  }
  return {
    version: typeof obj.version === 'number' ? obj.version : EXPORT_VERSION,
    exportedAt: typeof obj.exportedAt === 'string' ? obj.exportedAt : new Date().toISOString(),
    projects: obj.projects as Project[],
    bank: obj.bank as BankAccount,
  }
}
