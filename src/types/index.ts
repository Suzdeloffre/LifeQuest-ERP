// ============================================================================
//  Modèle de données — Life Planner
//  Toutes les entités du domaine sont décrites ici. Aucun `any`.
// ============================================================================

/** Niveau de facilité d'une tâche : 1 = très difficile … 5 = très facile. */
export type Ease = 1 | 2 | 3 | 4 | 5

/** Niveau de priorité. */
export type Priority = 'low' | 'medium' | 'high' | 'critical'

/**
 * Statut d'un projet :
 * - 'todo'         → à faire
 * - 'done_to_redo' → fait mais à refaire
 * - 'done'         → fait
 */
export type ProjectStatus = 'todo' | 'done_to_redo' | 'done'

/** Un poste de dépense du budget. */
export interface BudgetItem {
  id: string
  label: string
  amount: number
  done: boolean // true = ce poste a été payé
}

/** Budget global d'un projet. */
export interface Budget {
  totalEstimated: number // coût total estimé du projet
  items: BudgetItem[] // postes de dépenses détaillés
  paidAmount: number // montant déjà payé
}

/** Une sous-tâche nécessaire à la réalisation du projet. */
export interface SubTodo {
  id: string
  label: string
  done: boolean
  ease: Ease
  priority: Priority
}

/** Un événement de calendrier rattaché à un projet. */
export interface CalendarEvent {
  id: string
  label: string
  date: string // date ISO (YYYY-MM-DD)
  note?: string
}

/** Un projet de vie. */
export interface Project {
  id: string
  name: string
  description?: string
  status: ProjectStatus
  /** Commentaire — pertinent uniquement si status = 'done_to_redo' ou 'done'. */
  comment?: string
  ease: Ease
  priority: Priority
  budget: Budget
  todos: SubTodo[]
  events: CalendarEvent[]
  progress: number // 0–100
  /** Si true, la progression est calculée depuis les SubTodos cochés. */
  autoProgress: boolean
  createdAt: string // date ISO de création
}

/** Compte bancaire unique de l'utilisateur. */
export interface BankAccount {
  balance: number // solde actuel saisi par l'utilisateur
  updatedAt: string // date ISO de dernière mise à jour
}

/** Format du fichier d'export/import JSON. */
export interface LifePlanExport {
  version: number
  exportedAt: string
  projects: Project[]
  bank: BankAccount
}

// ----------------------------------------------------------------------------
//  Métadonnées d'affichage (libellés FR, couleurs)
// ----------------------------------------------------------------------------

export const STATUS_LABELS: Record<ProjectStatus, string> = {
  todo: 'À faire',
  done_to_redo: 'Fait, à refaire',
  done: 'Fait',
}

export const PRIORITY_LABELS: Record<Priority, string> = {
  low: 'Basse',
  medium: 'Moyenne',
  high: 'Haute',
  critical: 'Critique',
}

export const STATUS_ORDER: ProjectStatus[] = ['todo', 'done_to_redo', 'done']
export const PRIORITY_ORDER: Priority[] = ['low', 'medium', 'high', 'critical']
export const EASE_VALUES: Ease[] = [1, 2, 3, 4, 5]
