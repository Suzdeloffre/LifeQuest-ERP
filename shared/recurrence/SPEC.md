# Recurrence rule — shared specification (v1)

One single recurrence system shared by **ToDoToday** (Android, Kotlin), **LifeQuest** (web, TypeScript)
and the future LifeQuest server. Every implementation must pass all the cases in
[`vectors.json`](vectors.json): that file is the reference, not the code.

## Rule format (JSON, stored as is in the database)

```json
{ "v": 1, "freq": "MONTHLY", "interval": 1, "byWeekday": [2], "bySetPos": 2, "anchor": "SCHEDULE", "until": null }
```

| Field | Values | Meaning |
|---|---|---|
| `v` | `1` | Format version. |
| `freq` | `DAILY` `WEEKLY` `MONTHLY` `YEARLY` | Period. |
| `interval` | integer ≥ 1 | Every N periods (`DAILY` + `3` = every 3 days). |
| `byWeekday` | list of 1 (Monday) … 7 (Sunday) | `WEEKLY`: the days of the week. `MONTHLY` + `bySetPos`: the weekday to pick. |
| `bySetPos` | 1 … 4, or -1 (last) | `MONTHLY` only: "2nd Tuesday", "last Friday". |
| `byMonthDay` | 1 … 31, or -1 (last day) | `MONTHLY` / `YEARLY`: day of the month. Days that don't exist are clamped to the end of the month (31 → 28 in February) **without drifting**: the next month goes back to the 31st. |
| `anchor` | `SCHEDULE` `COMPLETION` | `SCHEDULE`: fixed calendar ("every Monday"). `COMPLETION`: counted from the day the task was done ("3 days after I water the plants"). |
| `until` | `YYYY-MM-DD` or absent | Last allowed date (included). |

Missing fields take their value from the **seed** (the first due date of the series):
`WEEKLY` without `byWeekday` → the seed's weekday; `MONTHLY` without `byMonthDay`/`bySetPos` → the seed's day of month;
`YEARLY` → the seed's day and month.

`anchor: COMPLETION` only uses `freq` + `interval` (`byWeekday`, `bySetPos`, `byMonthDay` are ignored).

## Computing the next occurrence

`next(rule, seed, previousDue, completedOn) → date | null`

* **SCHEDULE**: the first date of the calendar defined by `rule` + `seed` that is **strictly after
  `max(previousDue, completedOn)`**. Done late → missed occurrences are skipped, the series stays in phase.
  Done early → the next one comes after the planned date, not two at once.
* **COMPLETION**: `completedOn + interval × freq` (end of month clamped).
* Result after `until` → `null`: the series is over.

All calculations use **calendar dates** (no time, no time zone), which removes the
off-by-one-day bugs around daylight-saving changes.

## Task model (common to ToDoToday and LifeQuest)

Each occurrence is a task row. The rows of the same recurring task share:

| Field | Role |
|---|---|
| `uuid` | Unique identifier of the occurrence (stable across devices, for the future server). |
| `seriesUuid` | Identifier of the series (same for all occurrences). |
| `recurrence` | The rule above (JSON). |
| `recurrenceSeed` | Seed date of the series. |
| `spawnedFromUuid` | Occurrence whose completion created this one (lets "un-ticking" remove it, and prevents duplicates). |
| `startDate`, `dueDate` | Visibility window. The gap between them is kept from one occurrence to the next. |
| `basePriority` | Priority chosen by the user: each new occurrence starts again from it (automatic escalation is not inherited). |
| `updatedAt` | Last modification (epoch ms), for future synchronisation. |

New occurrence: subtasks unchecked, priority = `basePriority`, dates shifted to the next occurrence.
