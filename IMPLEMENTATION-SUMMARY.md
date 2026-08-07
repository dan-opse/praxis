# Implementation Summary

Compact record of changes made in the PRD roadmap implementation session (Aug 7, 2026). Implements in-app features from `features.md`; push notifications deferred.

## Scope

| Milestone | Status |
|-----------|--------|
| Per-rule breakdown (7/30/90/All adherence %) | Done |
| Per-rule streaks | Done |
| Violation post-mortem (model + form + log) | Done |
| Weekly report card | Done |
| Push notifications | Deferred (needs backend; incompatible with static export) |

## New files

| Path | Purpose |
|------|---------|
| `lib/analytics.ts` | `ruleAdherence`, `sessionsInWindow`, `findWorstRule`, `weeklyReport`, `mondayOfWeek`, rolling-window helpers |
| `hooks/useViolations.ts` | Cached violations hook (mirrors `useSessions` pattern) |
| `components/today/ViolationSheet.tsx` | Skippable bottom sheet: reason tag, note, improvement note |
| `components/insights/WeeklyReportCard.tsx` | In-app weekly recap card UI |
| `app/log/page.tsx` | Violation log — search, filter by rule/tag, delete |
| `app/report/page.tsx` | Full weekly report page |

## Modified files

### Data layer

- **`lib/types.ts`** — Added `Violation`, `ViolationReasonTag`, `VIOLATION_REASON_TAGS`.
- **`lib/db.ts`** — `DB_VERSION` 1 → 2; new `violations` store with indexes `by-ruleSetId`, `by-ruleId-date`; CRUD (`listViolations`, `listViolationsForRuleSet`, `getViolationForRuleDate`, `putViolation`, `deleteViolation`); `deleteRuleSet` now cascades violations.
- **`lib/streak.ts`** — Added `computePerRuleStreak`; removed `mostBrokenRules` / `BrokenRuleStat` (superseded by analytics).

### Pages

- **`app/page.tsx`** (Today) — Worst-rule callout via `StreakHero`; `ruleSetId`/`date` passed to `DisciplineCard`; link to `/report`.
- **`app/insights/page.tsx`** — Rolling 7D/30D/90D/All selector; per-rule adherence + streaks; links to `/report` and `/log`.
- **`app/calendar/page.tsx`** — Passes `ruleSetId` into `SessionEditorSheet`.
- **`app/settings/page.tsx`** — Export includes violations; copy updated for reset/export.

### Components

- **`components/insights/BrokenRulesCard.tsx`** — Adherence % worst-first with progress bars; optional per-rule streak flame badge.
- **`components/today/StreakHero.tsx`** — Optional worst-rule pill linking to Insights.
- **`components/today/DisciplineCard.tsx`** — Violation queue + `ViolationSheet` on rule break / bulk No; clears violations when rules re-followed.
- **`components/history/SessionEditorSheet.tsx`** — Accepts `ruleSetId`; forwards to `DisciplineCard`.

## Routes

| Route | Description |
|-------|-------------|
| `/log` | Searchable violation log (linked from Insights) |
| `/report` | Weekly report card (linked from Insights + Today) |

Bottom nav unchanged (5 tabs). New screens reached via in-page links.

## Key behavior

- **Adherence %** = days rule passed ÷ days rule was logged in window; rules with no logged days sort last.
- **Per-rule streak** = consecutive trading days that rule passed (weekends skipped; same grace as global streak).
- **Violation capture** = triggered when a rule flips to not-followed or user taps No; skippable; supports multi-rule queue.
- **Weekly report** = Mon–Fri trading week; perfect days X/Y where missed days count as not-perfect; weakest rule, current streak, top violation reason.

## Verification

- `tsc --noEmit` — pass
- `next build` (static export) — pass; 11 routes including `/log`, `/report`
- Analytics date logic — sanity-checked via compiled JS

## Pre-existing lint (unchanged)

- `components/today/WeekendRelaxModal.tsx` — `set-state-in-effect` error
- `hooks/useRuleSets.ts` — unused eslint-disable warning

## Not in this session

- `features.md` — PRD reference (was already present, not edited)
- Push notifications / service worker / VAPID backend
