# Practice #13 – Test results (actual output)

Environment: Windows 11, Node v24.22.1, npm 11.19.1, Vitest 2.1.9. Full raw output is in `docs/evidence/`.

## Commands

```bash
npm test            # = vitest run (evidence files use: npx vitest run --reporter=verbose)
npm run typecheck
npm run lint
npm run build
npx vitest run src/lib/contract.test.ts --reporter=verbose   # only the contract suite
```

## Summary per stage

| Stage | Tests | Typecheck | Lint | Build | Evidence |
| --- | --- | --- | --- | --- | --- |
| Baseline (`main`, before any change) | **106 passed / 106** (6 files) | pass | pass | pass | `01`–`04-baseline-*.txt` |
| Issue #2 tests added, fix **not** applied | contract suite: **3 failed / 20 passed** (R2-1, R2-4, R2-5 fail – expected) | – | – | – | `05-regression-tests-before-fix.txt` |
| Issue #1 fix applied | **112 passed / 112** (6 files) | pass | pass | pass (bundle 177.73 → 178.02 kB) | `06`–`09-after-*.txt` |
| R2-7 added for AI-review finding S2/T2, code not changed yet | contract suite: **1 failed / 23 passed** (R2-7 fails – expected) | – | – | – | `11-review-followup-before-fix.txt` |
| AI-review follow-up applied (commit `b4eaf01`) | **113 passed / 113** (6 files) | pass | pass | pass (178.02 kB) | `12`–`15-after-review-*.txt` |

## Test table – expected vs observed

Simulated current time 09:15, room A-101 unless stated (fictional data: A-101 has 09:00–10:00, 10:30–11:30, 14:00–15:00; B-202 is blocked).

| # | Case (AC) | Input (start / duration / room) | Expected | Observed before fix | Observed after fix | Covered by |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Duration 0 (AC2, AC6) | 12:00 / 0 / A-101 | `INVALID_DURATION`, generic "whole number of minutes from 1 to 120" | as expected ✅ | as expected ✅ | T4, R2-3, manual |
| 2 | Duration 120 – boundary (AC2) | 12:00 / 120 / A-101 | Available 12:00–14:00 | as expected ✅ | as expected ✅ | edge "duration 120", R2-2, manual |
| 3 | Duration 121 (AC2, AC6) – **Issue #1** | 12:00 / 121 / A-101 | `INVALID_DURATION`, `available=false`, "Duration is too long: 121 min requested … shorten it by 1 min." | code ✅ but **generic message** ❌ ("Duration must be a whole number of minutes from 1 to 120.") | as expected ✅ | T5, R2-1, manual, screenshots |
| 4 | Normalised input | 12:00 / " 0150 " / A-101 | "150 min requested … shorten it by 30 min" | generic message ❌ | as expected ✅ | R2-4 |
| 5 | Very large values | 12:00 / 1441, 23 digits, 400 digits | "more than 24 hours requested", no exponent | generic message ❌ | as expected ✅ (400 digits only after review follow-up `b4eaf01`) | R2-5, R2-7 |
| 6 | Non-numeric / empty | 12:00 / abc, "" | generic message | as expected ✅ | as expected ✅ | R2-3, edge cases, manual |
| 7 | Overlap (AC3) | 09:30 / 60 / A-101 | Unavailable `OVERLAP` (09:00–10:00) | as expected ✅ | as expected ✅ | T2, manual |
| 8 | Blocked room (AC4) | 12:00 / 60 / B-202 | Unavailable `ROOM_BLOCKED` | as expected ✅ | as expected ✅ | T3, manual |
| 9 | Adjacent interval (AC3) | 10:00 / 30 / A-101 | Available (touches 10:00 and 10:30) | as expected ✅ | as expected ✅ | T7, manual |
| 10 | Touching end (AC3) | 11:30 / 30 / A-101 | Available | as expected ✅ | as expected ✅ | request suite, manual |
| 11 | Past start (AC1) | 08:00 / 30 / A-101 | `PAST_START` | as expected ✅ | as expected ✅ | T6, manual |
| 12 | Validation order unchanged | 25:00 / 121; 08:00 / 121 / B-202 | `INVALID_START_TIME`; `INVALID_DURATION` | as expected ✅ | as expected ✅ | R2-6 |
| 13 | Bookings unchanged (AC5) | all checks above | 6 bookings, same JSON | as expected ✅ | as expected ✅ | T8, R2-6, availability T15, UI footer "unchanged since page load" |

## Tests per suite

| Suite | Baseline | After fix |
| --- | --- | --- |
| `availability.first.test.ts` | 17 ✅ | 17 ✅ |
| `availability.test.ts` | 22 ✅ | 22 ✅ |
| `availability.regression.test.ts` | 2 ✅ | 2 ✅ |
| `contract.test.ts` | 17 ✅ | 23 ✅ (+6 Issue #2 tests R2-1 … R2-6); 24 ✅ after review follow-up (R2-7) |
| `explain.test.ts` | 30 ✅ | 30 ✅ |
| `request.test.ts` | 18 ✅ | 18 ✅ |
| **Total** | **106** | **112** → **113** after review follow-up |

The rule-engine suites (`availability*.test.ts`, 41 tests, including the 121-minute case T07 for the start/end form) were not modified and pass before and after.
