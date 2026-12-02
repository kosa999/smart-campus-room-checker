# Practice #13 – Simulated AI-agent review log

| Item | Value |
| --- | --- |
| Reviewed change | branch `fix/duration-feedback` (Issue #1 + Issue #2), diff against `main` |
| Files in the diff | `src/lib/contract.ts`, `src/lib/contract.test.ts` |
| Reviewer | AI assistant in **read-only** mode, three simulated roles: security, performance, tests |
| Rules | AI findings are hypotheses. Each one was checked against the code, a probe run or the test output before it was classified. Nothing was accepted on the AI's word alone. |
| Classification | **confirmed** = reproduced in code or by a test/probe · **unverified** = plausible, not checked yet · **unsupported** = checked and found false |
| Severity | high / medium / low / info |

Line numbers refer to the reviewed commit `93d8bb3` on `fix/duration-feedback` (before the review follow-up `b4eaf01`).

## Prompt used

> Review the PR diff for `src/lib/contract.ts` and `src/lib/contract.test.ts` in read-only mode. Do not edit files.
> Act as three reviewers: (1) security – input handling, injection, secrets, permissions, data exposure;
> (2) performance – unnecessary work, regressions, bundle size; (3) tests – missing cases, weak assertions.
> For every finding give file:line, severity, and the evidence needed to verify it. Say "no finding" when there is none.

## Findings

| ID | Role | File:line | Finding | Severity | How it was verified | Classification | Decision |
| --- | --- | --- | --- | --- | --- | --- | --- |
| S1 | Security | `src/lib/contract.ts:57-63` | User input could be echoed into the message (injection / confusing text). | info | The message uses the parsed `Number`, never `durationText`; test R2-4 (`' 0150 '` → "150 min") passes. React also escapes `{result.message}` (`DurationChecker.tsx:102`). | **unsupported** | No change |
| S2 | Security / input | `src/lib/contract.ts:73-74` | A digits-only input with 309+ digits becomes `Infinity`; `Number.isInteger(Infinity)` is `false`, so a too-long duration gets the generic "must be a whole number…" message instead of "too long". | low | Probe run: 400 × "9" → `Number()` = `Infinity`, `isInteger` = `false`, result message = generic text (see probe output below). | **confirmed** | Fix in a follow-up commit: treat any digits-only value as a whole number (`Number.isNaN` instead of `Number.isInteger`) so `Infinity` goes to the "more than 24 hours" branch; add a test |
| S3 | Security | whole diff | Secrets, new dependencies, network calls or permission changes added. | info | `git diff --stat main` shows only the two files; no `package*.json`, no `.env`, no `fetch`/URLs in the diff. | **unsupported** | No change |
| S4 | Security / privacy | `src/lib/contract.ts:81-84` | The new message could expose booking details (names of people who booked). | info | The duration branch returns before `bookings` is used; the message contains only numbers and the limit. Existing test "messages never reveal who booked the room" still passes. | **unsupported** | No change |
| P1 | Performance | `src/lib/contract.ts:57-63` | Extra work on every check. | info | `tooLongMessage` runs only on the rejection path; constant time; no new state or re-render in `DurationChecker`. Bundle: 177.73 kB → 178.02 kB (+0.29 kB), see `docs/evidence/04` vs `09`. | **confirmed (negligible)** | Accept |
| P2 | Performance | `src/lib/contract.ts:73` | Regex/`Number()` on very long input could be slow (ReDoS). | info | `/^\d+$/` has no nested quantifiers (linear time). Probe with a 400-character input finished instantly in the test run. | **unsupported** | No change |
| T1 | Tests | `src/lib/contract.test.ts:114-121` | R2-1 pins the full message string, so any copy change breaks the test. | low | True by inspection. This is intentional: the message text *is* the requirement of Issue #1. Other tests (R2-3, R2-5) also use exact text. | **confirmed** | Accept (documented in PR) |
| T2 | Tests | `src/lib/contract.test.ts:146-154` | Boundary of the "more than 24 hours" branch is not tested on both sides (1440 vs 1441); `Infinity` case (S2) has no test. | low | 1441 and a 23-digit value are tested; 1440 and a 400-digit value are not. Probe: 1440 → "1440 min requested … shorten it by 1320 min". | **confirmed** | Add 1440 and 400-digit cases with the S2 fix |
| T3 | Tests | `src/components/DurationChecker.tsx:91-104` | No component test proves the new message is actually rendered in the UI. | low | The project has no jsdom/Testing Library; adding them needs human approval (AGENTS.md: no new dependencies without review). Covered instead by the manual UI check (`docs/evidence/10-manual-ui-checks.txt`) and before/after screenshots. | **confirmed (gap)** | Out of scope; follow-up suggestion |
| T4 | Tests | `src/lib/availability.ts:55`, `src/lib/availability.test.ts:61` | The start/end form (`RoomChecker`) still shows the old wording for 121 minutes, so the two forms now use different text. | low | True by inspection; covered by T07 (`/120-minute maximum/`). `explain.ts:55` depends on the "Booking exceeds" prefix, and AGENTS.md forbids editing `availability.ts` in this task. | **confirmed (out of scope)** | Follow-up issue suggestion, not in this PR |
| T5 | Tests / a11y | `src/components/DurationChecker.tsx:91` | Screen readers announce the new message because the result is inside `aria-live="polite"`. | info | The attribute is present, but no screen reader was used to check it. | **unverified** | Mention in PR, check manually if time allows |

### Probe output used for S2 / T2 (real run, 2026-12-02)

```
400-digit Number(): Infinity | isInteger: false | regex /^\d+$/: true
400-digit => INVALID_DURATION | Duration must be a whole number of minutes from 1 to 120.
1440 => INVALID_DURATION | Duration is too long: 1440 min requested. The maximum booking length is 120 min (2 hours), so shorten it by 1320 min.
1441 => INVALID_DURATION | Duration is too long: more than 24 hours requested. The maximum booking length is 120 min (2 hours).
```

## Summary

- 11 findings: 4 confirmed and acted on or accepted, 2 confirmed but out of scope (T3, T4), 4 unsupported, 1 unverified.
- No high or medium findings. The booking decision (`available`, `reasonCode`, `validationError`) is unchanged for every input.
- Follow-up commit `b4eaf01` on the same branch fixes S2 and adds test R2-7 for T2: R2-7 failed before the change (`docs/evidence/11`) and the full suite passes after it (113/113, `docs/evidence/12`).
- The AI review does **not** replace the human review: Ospanbekov Arystan (@osspanbekov) reviewed and approved PR #3 independently before merge.
