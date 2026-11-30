// ============================================================================
//  Store Pinia des projets.
//  La source de vérité réactive vit ici (UI), et chaque mutation est
//  répercutée dans SQLite via la couche db/sqlite.ts.
// ============================================================================
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import * as dbApi from '@/db/sqlite'
import { progressFromTodos } from '@/utils/format'
import type {
  BudgetItem,
  CalendarEvent,
  Ease,
  Priority,
  Project,
  ProjectStatus,
  SubTodo,
} from '@/types'

export const useProjectStore = defineStore('projects', () => {
  const projects = ref<Project[]>([])
  const ready = ref(false)

  /** Charge les projets depuis SQLite (à appeler une fois la base initialisée). */
  function hydrate(): void {
    projects.value = dbApi.loadProjects()
    ready.value = true
  }

  /** Persiste l'état courant dans SQLite. */
  function persist(): void {
    dbApi.saveProjects(projects.value)
  }

  // --- Accès -----------------------------------------------------------------

  /** Projets triés alphabétiquement (insensible à la casse), A→Z strict. */
  const sortedProjects = computed<Project[]>(() =>
    [...projects.value].sort((a, b) =>
      a.name.localeCompare(b.name, 'fr', { sensitivity: 'base' }),
    ),
  )

  function getById(id: string): Project | undefined {
    return projects.value.find((p) => p.id === id)
  }

  // --- Mutations projet ------------------------------------------------------

  /** Crée un nouveau projet vide avec des valeurs par défaut raisonnables. */
  function createProject(name: string): Project {
    const now = new Date().toISOString()
    const project: Project = {
      id: crypto.randomUUID(),
      name: name.trim() || 'Nouveau projet',
      description: '',
      status: 'todo',
      comment: '',
      ease: 3,
      priority: 'medium',
      budget: { totalEstimated: 0, items: [], paidAmount: 0 },
      todos: [],
      events: [],
      progress: 0,
      autoProgress: false,
      createdAt: now,
    }
    projects.value.push(project)
    persist()
    return project
  }

  /** Applique des modifications partielles à un projet. */
  function updateProject(id: string, patch: Partial<Project>): void {
    const p = getById(id)
    if (!p) return
    Object.assign(p, patch)
    syncProgress(p)
    persist()
  }

  function deleteProject(id: string): void {
    projects.value = projects.value.filter((p) => p.id !== id)
    persist()
  }

  /** Recalcule la progression si le mode auto est actif. */
  function syncProgress(p: Project): void {
    if (p.autoProgress) p.progress = progressFromTodos(p.todos)
  }

  // --- Sous-tâches -----------------------------------------------------------

  function addSubTodo(projectId: string, label: string): void {
    const p = getById(projectId)
    if (!p) return
    const todo: SubTodo = {
      id: crypto.randomUUID(),
      label: label.trim() || 'Nouvelle sous-tâche',
      done: false,
      ease: 3,
      priority: 'medium',
    }
    p.todos.push(todo)
    syncProgress(p)
    persist()
  }

  function updateSubTodo(projectId: string, todoId: string, patch: Partial<SubTodo>): void {
    const p = getById(projectId)
    const t = p?.todos.find((x) => x.id === todoId)
    if (!p || !t) return
    Object.assign(t, patch)
    syncProgress(p)
    persist()
  }

  function deleteSubTodo(projectId: string, todoId: string): void {
    const p = getById(projectId)
    if (!p) return
    p.todos = p.todos.filter((t) => t.id !== todoId)
    syncProgress(p)
    persist()
  }

  /** Réordonne une sous-tâche (drag & drop) de l'index `from` vers `to`. */
  function moveSubTodo(projectId: string, from: number, to: number): void {
    const p = getById(projectId)
    if (!p) return
    if (from < 0 || from >= p.todos.length || to < 0 || to >= p.todos.length) return
    const [moved] = p.todos.splice(from, 1)
    p.todos.splice(to, 0, moved)
    persist()
  }

  // --- Budget ----------------------------------------------------------------

  function setBudgetTotal(projectId: string, total: number): void {
    const p = getById(projectId)
    if (!p) return
    p.budget.totalEstimated = Math.max(0, total)
    persist()
  }

  function addBudgetItem(projectId: string, label: string, amount: number): void {
    const p = getById(projectId)
    if (!p) return
    const item: BudgetItem = {
      id: crypto.randomUUID(),
      label: label.trim() || 'Poste',
      amount: Math.max(0, amount),
      done: false,
    }
    p.budget.items.push(item)
    recomputePaid(p)
    persist()
  }

  function updateBudgetItem(projectId: string, itemId: string, patch: Partial<BudgetItem>): void {
    const p = getById(projectId)
    const item = p?.budget.items.find((i) => i.id === itemId)
    if (!p || !item) return
    Object.assign(item, patch)
    recomputePaid(p)
    persist()
  }

  function deleteBudgetItem(projectId: string, itemId: string): void {
    const p = getById(projectId)
    if (!p) return
    p.budget.items = p.budget.items.filter((i) => i.id !== itemId)
    recomputePaid(p)
    persist()
  }

  /** Le montant payé = somme des postes marqués « payé ». */
  function recomputePaid(p: Project): void {
    p.budget.paidAmount = p.budget.items
      .filter((i) => i.done)
      .reduce((sum, i) => sum + i.amount, 0)
  }

  // --- Événements ------------------------------------------------------------

  function addEvent(projectId: string, label: string, date: string, note?: string): void {
    const p = getById(projectId)
    if (!p) return
    const event: CalendarEvent = {
      id: crypto.randomUUID(),
      label: label.trim() || 'Événement',
      date,
      note: note?.trim() || undefined,
    }
    p.events.push(event)
    persist()
  }

  function updateEvent(projectId: string, eventId: string, patch: Partial<CalendarEvent>): void {
    const p = getById(projectId)
    const e = p?.events.find((x) => x.id === eventId)
    if (!p || !e) return
    Object.assign(e, patch)
    persist()
  }

  function deleteEvent(projectId: string, eventId: string): void {
    const p = getById(projectId)
    if (!p) return
    p.events = p.events.filter((e) => e.id !== eventId)
    persist()
  }

  // --- Import / remplacement global -----------------------------------------

  /** Remplace tous les projets (utilisé à l'import JSON). */
  function replaceAll(next: Project[]): void {
    projects.value = next
    persist()
  }

  return {
    projects,
    ready,
    sortedProjects,
    hydrate,
    getById,
    createProject,
    updateProject,
    deleteProject,
    addSubTodo,
    updateSubTodo,
    deleteSubTodo,
    moveSubTodo,
    setBudgetTotal,
    addBudgetItem,
    updateBudgetItem,
    deleteBudgetItem,
    addEvent,
    updateEvent,
    deleteEvent,
    replaceAll,
  }
})

// Types réexportés pour confort d'usage dans les composants.
export type { Ease, Priority, ProjectStatus }
