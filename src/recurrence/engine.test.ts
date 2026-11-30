import { describe, expect, it } from 'vitest'
import vectors from '../../shared/recurrence/vectors.json'
import { nextOccurrence, parseRule } from './engine'
import type { RecurrenceRule } from './types'

interface Case {
  name: string
  rule: RecurrenceRule
  seed: string
  previousDue: string
  completedOn: string
  expected: string | null
}

describe('recurrence engine — shared cases (same file as ToDoToday)', () => {
  it('loads the cases', () => expect((vectors.cases as Case[]).length).toBeGreaterThanOrEqual(20))

  for (const c of vectors.cases as Case[]) {
    it(c.name, () => {
      expect(nextOccurrence(c.rule, c.seed, c.previousDue, c.completedOn)).toBe(c.expected)
    })
  }
})

describe('parseRule', () => {
  it('reads a v1 rule', () => {
    expect(parseRule('{"v":1,"freq":"WEEKLY","interval":2,"byWeekday":[1],"anchor":"SCHEDULE"}')?.interval).toBe(2)
  })
  it('rejects the old ToDoToday format and garbage', () => {
    expect(parseRule('{"type":"Daily"}')).toBeNull()
    expect(parseRule('not json')).toBeNull()
    expect(parseRule(null)).toBeNull()
  })
})
