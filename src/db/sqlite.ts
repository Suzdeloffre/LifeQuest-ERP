// ============================================================================
//  Couche d'accès SQLite (via sql.js — SQLite compilé en WebAssembly).
//  100 % côté navigateur : aucun backend. Le binaire de la base est
//  sérialisé puis stocké dans le localStorage pour persister entre sessions.
// ============================================================================
import initSqlJs, { type Database, type SqlJsStatic } from 'sql.js'
// Vite résout cette URL vers le fichier WASM bundlé localement (pas de CDN).
import wasmUrl from 'sql.js/dist/sql-wasm.wasm?url'
import { SCHEMA_SQL } from './schema'
import type {
  BankAccount,
  Budget,
  BudgetItem,
  CalendarEvent,
  Ease,
  Priority,
  Project,
  ProjectStatus,
  SubTodo,
} from '@/types'

const STORAGE_KEY = 'lifeplanner.sqlite'

let SQL: SqlJsStatic | null = null
let db: Database | null = null

/** Convertit un entier SQLite (0/1) en booléen. */
function toBool(v: unknown): boolean {
  return v === 1 || v === '1' || v === true
}

/** Encode un Uint8Array en base64 (pour le localStorage). */
function bytesToBase64(bytes: Uint8Array): string {
  let binary = ''
  const chunk = 0x8000
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk))
  }
  return btoa(binary)
}

/** Décode une chaîne base64 vers un Uint8Array. */
function base64ToBytes(b64: string): Uint8Array {
  const binary = atob(b64)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
  return bytes
}

/**
 * Initialise la base : charge le moteur WASM, restaure la base existante
 * depuis le localStorage si présente, sinon crée le schéma.
 */
export async function initDatabase(): Promise<void> {
  if (db) return
  if (!SQL) {
    SQL = await initSqlJs({ locateFile: () => wasmUrl })
  }
  const saved = localStorage.getItem(STORAGE_KEY)
  if (saved) {
    db = new SQL.Database(base64ToBytes(saved))
  } else {
    db = new SQL.Database()
    db.run(SCHEMA_SQL)
    // Ligne unique du compte bancaire.
    db.run('INSERT INTO bank (id, balance, updated_at) VALUES (1, 0, ?)', [
      new Date().toISOString(),
    ])
    persist()
  }
  // S'assure que le schéma est à jour même sur une base restaurée.
  db.run(SCHEMA_SQL)
}

function requireDb(): Database {
  if (!db) throw new Error('Base de données non initialisée. Appelez initDatabase() au démarrage.')
  return db
}

/** Sérialise la base et l'enregistre dans le localStorage. */
export function persist(): void {
  const data = requireDb().export()
  localStorage.setItem(STORAGE_KEY, bytesToBase64(data))
}

// ----------------------------------------------------------------------------
//  Lecture
// ----------------------------------------------------------------------------

/** Charge tous les projets avec leurs entités liées. */
export function loadProjects(): Project[] {
  const database = requireDb()
  const projects: Project[] = []

  const res = database.exec('SELECT * FROM projects')
  if (res.length === 0) return projects

  const { columns, values } = res[0]
  for (const row of values) {
    const r = Object.fromEntries(columns.map((c, i) => [c, row[i]])) as Record<string, unknown>
    const id = String(r.id)

    const budget: Budget = {
      totalEstimated: Number(r.budget_total),
      paidAmount: Number(r.budget_paid),
      items: loadBudgetItems(id),
    }

    projects.push({
      id,
      name: String(r.name),
      description: r.description == null ? undefined : String(r.description),
      status: String(r.status) as ProjectStatus,
      comment: r.comment == null ? undefined : String(r.comment),
      ease: Number(r.ease) as Ease,
      priority: String(r.priority) as Priority,
      progress: Number(r.progress),
      autoProgress: toBool(r.auto_progress),
      budget,
      todos: loadSubTodos(id),
      events: loadEvents(id),
      createdAt: String(r.created_at),
    })
  }
  return projects
}

function loadBudgetItems(projectId: string): BudgetItem[] {
  const stmt = requireDb().prepare(
    'SELECT id, label, amount, done FROM budget_items WHERE project_id = ?',
  )
  stmt.bind([projectId])
  const items: BudgetItem[] = []
  while (stmt.step()) {
    const r = stmt.getAsObject()
    items.push({
      id: String(r.id),
      label: String(r.label),
      amount: Number(r.amount),
      done: toBool(r.done),
    })
  }
  stmt.free()
  return items
}

function loadSubTodos(projectId: string): SubTodo[] {
  const stmt = requireDb().prepare(
    'SELECT id, label, done, ease, priority FROM subtodos WHERE project_id = ? ORDER BY position ASC',
  )
  stmt.bind([projectId])
  const todos: SubTodo[] = []
  while (stmt.step()) {
    const r = stmt.getAsObject()
    todos.push({
      id: String(r.id),
      label: String(r.label),
      done: toBool(r.done),
      ease: Number(r.ease) as Ease,
      priority: String(r.priority) as Priority,
    })
  }
  stmt.free()
  return todos
}

function loadEvents(projectId: string): CalendarEvent[] {
  const stmt = requireDb().prepare(
    'SELECT id, label, date, note FROM events WHERE project_id = ? ORDER BY date ASC',
  )
  stmt.bind([projectId])
  const events: CalendarEvent[] = []
  while (stmt.step()) {
    const r = stmt.getAsObject()
    events.push({
      id: String(r.id),
      label: String(r.label),
      date: String(r.date),
      note: r.note == null ? undefined : String(r.note),
    })
  }
  stmt.free()
  return events
}

/** Charge le compte bancaire (crée la ligne par défaut si absente). */
export function loadBank(): BankAccount {
  const res = requireDb().exec('SELECT balance, updated_at FROM bank WHERE id = 1')
  if (res.length === 0 || res[0].values.length === 0) {
    return { balance: 0, updatedAt: new Date().toISOString() }
  }
  const [balance, updatedAt] = res[0].values[0]
  return { balance: Number(balance), updatedAt: String(updatedAt) }
}

// ----------------------------------------------------------------------------
//  Écriture — on réécrit l'intégralité de l'état (simple et fiable à cette
//  échelle : application personnelle, volumétrie faible).
// ----------------------------------------------------------------------------

/** Persiste la totalité des projets (remplace tout) puis sauvegarde. */
export function saveProjects(projects: Project[]): void {
  const database = requireDb()
  database.run('BEGIN TRANSACTION')
  try {
    database.run('DELETE FROM budget_items')
    database.run('DELETE FROM subtodos')
    database.run('DELETE FROM events')
    database.run('DELETE FROM projects')

    for (const p of projects) {
      database.run(
        `INSERT INTO projects
          (id, name, description, status, comment, ease, priority, progress, auto_progress, budget_total, budget_paid, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          p.id,
          p.name,
          p.description ?? null,
          p.status,
          p.comment ?? null,
          p.ease,
          p.priority,
          p.progress,
          p.autoProgress ? 1 : 0,
          p.budget.totalEstimated,
          p.budget.paidAmount,
          p.createdAt,
        ],
      )

      for (const item of p.budget.items) {
        database.run(
          'INSERT INTO budget_items (id, project_id, label, amount, done) VALUES (?, ?, ?, ?, ?)',
          [item.id, p.id, item.label, item.amount, item.done ? 1 : 0],
        )
      }

      p.todos.forEach((t, index) => {
        database.run(
          'INSERT INTO subtodos (id, project_id, label, done, ease, priority, position) VALUES (?, ?, ?, ?, ?, ?, ?)',
          [t.id, p.id, t.label, t.done ? 1 : 0, t.ease, t.priority, index],
        )
      })

      for (const e of p.events) {
        database.run(
          'INSERT INTO events (id, project_id, label, date, note) VALUES (?, ?, ?, ?, ?)',
          [e.id, p.id, e.label, e.date, e.note ?? null],
        )
      }
    }
    database.run('COMMIT')
  } catch (err) {
    database.run('ROLLBACK')
    throw err
  }
  persist()
}

/** Met à jour le compte bancaire puis sauvegarde. */
export function saveBank(bank: BankAccount): void {
  requireDb().run(
    `INSERT INTO bank (id, balance, updated_at) VALUES (1, ?, ?)
       ON CONFLICT(id) DO UPDATE SET balance = excluded.balance, updated_at = excluded.updated_at`,
    [bank.balance, bank.updatedAt],
  )
  persist()
}

/** Vide complètement la base (réinitialisation). */
export function resetDatabase(): void {
  const database = requireDb()
  database.run('DELETE FROM budget_items')
  database.run('DELETE FROM subtodos')
  database.run('DELETE FROM events')
  database.run('DELETE FROM projects')
  database.run('UPDATE bank SET balance = 0, updated_at = ? WHERE id = 1', [
    new Date().toISOString(),
  ])
  persist()
}
