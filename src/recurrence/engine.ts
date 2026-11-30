import type { IsoDate, RecurrenceRule } from './types'

/**
 * Recurrence engine — same behaviour as RecurrenceEngine.kt in ToDoToday.
 * Works on calendar dates only: day arithmetic is done in UTC, so a date never
 * shifts by one day because of the time zone or a daylight-saving change.
 */

const DAY_MS = 86_400_000
const MAX_PERIODS = 2000

interface Ymd { y: number; m: number; d: number }

const parse = (date: IsoDate): Ymd => {
  const [y, m, d] = date.split('-').map(Number)
  return { y, m, d }
}
const toDayNumber = ({ y, m, d }: Ymd): number => Date.UTC(y, m - 1, d) / DAY_MS
const fromDayNumber = (n: number): IsoDate => new Date(n * DAY_MS).toISOString().slice(0, 10)
const format = ({ y, m, d }: Ymd): IsoDate => fromDayNumber(toDayNumber({ y, m, d }))
const daysInMonth = (y: number, m: number): number => new Date(Date.UTC(y, m, 0)).getUTCDate()
/** 1 = Monday … 7 = Sunday */
const isoWeekday = (date: IsoDate): number => ((new Date(toDayNumber(parse(date)) * DAY_MS).getUTCDay() + 6) % 7) + 1

export const addDays = (date: IsoDate, days: number): IsoDate => fromDayNumber(toDayNumber(parse(date)) + days)

/** Adds months, clamping to the end of the month (Jan 31 + 1 month = Feb 28/29). */
export const addMonths = (date: IsoDate, months: number): IsoDate => {
  const { y, m, d } = parse(date)
  const index = y * 12 + (m - 1) + months
  const ny = Math.floor(index / 12)
  const nm = (index % 12 + 12) % 12 + 1
  return format({ y: ny, m: nm, d: Math.min(d, daysInMonth(ny, nm)) })
}

const max = (a: IsoDate, b: IsoDate): IsoDate => (a > b ? a : b)
const alignDown = (value: number, interval: number): number => Math.floor(value / interval) * interval

/** Day of month, -1 = last; 31 in a 30-day month gives the 30th (clamped, no drift). */
const clampedDay = (y: number, m: number, day: number): IsoDate =>
  format({ y, m, d: day === -1 ? daysInMonth(y, m) : Math.min(Math.max(day, 1), daysInMonth(y, m)) })

/** Occurrence inside a month: nth weekday, or day of month clamped. null if it doesn't exist (5th Tuesday). */
const dayInMonth = (rule: RecurrenceRule, seed: IsoDate, y: number, m: number): IsoDate | null => {
  const weekday = rule.byWeekday?.[0]
  if (rule.bySetPos != null && weekday != null) {
    if (rule.bySetPos === -1) {
      const last = clampedDay(y, m, -1)
      return addDays(last, -((isoWeekday(last) - weekday + 7) % 7))
    }
    const first = format({ y, m, d: 1 })
    const candidate = addDays(first, ((weekday - isoWeekday(first) + 7) % 7) + 7 * (rule.bySetPos - 1))
    return parse(candidate).m === m ? candidate : null
  }
  return clampedDay(y, m, rule.byMonthDay ?? parse(seed).d)
}

/** First date of the calendar (rule + seed) strictly after `after`. */
const firstScheduledAfter = (rule: RecurrenceRule, seed: IsoDate, after: IsoDate, interval: number): IsoDate | null => {
  const earliest = max(addDays(after, 1), seed)
  switch (rule.freq) {
    case 'DAILY': {
      const days = toDayNumber(parse(earliest)) - toDayNumber(parse(seed))
      return addDays(seed, Math.ceil(days / interval) * interval)
    }
    case 'WEEKLY': {
      const days = [...(rule.byWeekday?.length ? rule.byWeekday : [isoWeekday(seed)])].sort((a, b) => a - b)
      const seedMonday = addDays(seed, -(isoWeekday(seed) - 1))
      const startMonday = addDays(earliest, -(isoWeekday(earliest) - 1))
      const weeks = (toDayNumber(parse(startMonday)) - toDayNumber(parse(seedMonday))) / 7
      let period = alignDown(weeks, interval)
      for (let i = 0; i < MAX_PERIODS; i++, period += interval) {
        const monday = addDays(seedMonday, period * 7)
        const hit = days.map((day) => addDays(monday, day - 1)).find((date) => date >= earliest)
        if (hit) return hit
      }
      return null
    }
    case 'MONTHLY': {
      const s = parse(seed)
      const e = parse(earliest)
      let period = alignDown((e.y * 12 + e.m) - (s.y * 12 + s.m), interval)
      for (let i = 0; i < MAX_PERIODS; i++, period += interval) {
        const index = s.y * 12 + (s.m - 1) + period
        const candidate = dayInMonth(rule, seed, Math.floor(index / 12), (index % 12) + 1)
        if (candidate && candidate >= earliest) return candidate
      }
      return null
    }
    case 'YEARLY': {
      const s = parse(seed)
      let period = alignDown(parse(earliest).y - s.y, interval)
      for (let i = 0; i < MAX_PERIODS; i++, period += interval) {
        const candidate = clampedDay(s.y + period, s.m, rule.byMonthDay ?? s.d)
        if (candidate >= earliest) return candidate
      }
      return null
    }
  }
}

/**
 * Next due date of a recurring task.
 * @param seed first due date of the series (defines the phase and the default days)
 * @param previousDue due date of the occurrence that has just been done
 * @param completedOn day it was done
 * @returns the next due date, or null when the series is over (`until` passed)
 */
export function nextOccurrence(rule: RecurrenceRule, seed: IsoDate, previousDue: IsoDate, completedOn: IsoDate): IsoDate | null {
  const interval = Math.max(1, Math.floor(rule.interval || 1))
  let result: IsoDate | null
  if (rule.anchor === 'COMPLETION') {
    result =
      rule.freq === 'DAILY' ? addDays(completedOn, interval)
      : rule.freq === 'WEEKLY' ? addDays(completedOn, 7 * interval)
      : rule.freq === 'MONTHLY' ? addMonths(completedOn, interval)
      : addMonths(completedOn, 12 * interval)
  } else {
    result = firstScheduledAfter(rule, seed, max(previousDue, completedOn), interval)
  }
  if (result && rule.until && result > rule.until) return null
  return result
}

/** Reads a rule stored as JSON; null if absent or not a valid v1 rule. */
export function parseRule(json: string | null | undefined): RecurrenceRule | null {
  if (!json) return null
  try {
    const rule = JSON.parse(json) as RecurrenceRule
    const ok = rule && rule.v === 1 && ['DAILY', 'WEEKLY', 'MONTHLY', 'YEARLY'].includes(rule.freq)
    return ok ? { ...rule, interval: rule.interval ?? 1, anchor: rule.anchor ?? 'SCHEDULE' } : null
  } catch {
    return null
  }
}
