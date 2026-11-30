/**
 * Recurrence rule, format v1 shared with ToDoToday (Android).
 * Reference: shared/recurrence/SPEC.md — expected behaviour: shared/recurrence/vectors.json
 */
export type Freq = 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'YEARLY'

/** SCHEDULE = fixed calendar ("every Monday"); COMPLETION = counted from the day it was done */
export type Anchor = 'SCHEDULE' | 'COMPLETION'

export interface RecurrenceRule {
  v: 1
  freq: Freq
  /** Every N periods (>= 1) */
  interval: number
  /** 1 = Monday … 7 = Sunday */
  byWeekday?: number[]
  /** MONTHLY only: 1..4 = nth weekday, -1 = last */
  bySetPos?: number
  /** 1..31, -1 = last day of the month */
  byMonthDay?: number
  anchor: Anchor
  /** Last allowed date (included), YYYY-MM-DD */
  until?: string | null
}

/** Calendar date as "YYYY-MM-DD" (no time, no time zone) */
export type IsoDate = string
