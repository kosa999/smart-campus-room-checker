# Improve feedback for durations over 120 minutes (#1) + regression tests (#2)

Closes #1
Closes #2

## Problem
In the duration form, a 121-minute request was rejected with the generic text
"Duration must be a whole number of minutes from 1 to 120." – the same text as for `0` or `abc`.
The user was not told that the booking is too long or by how much (AC6).

## What changed
| File | Change |
| --- | --- |
| `src/lib/contract.ts` | `validateRequest` now splits the duration check: invalid/≤0 input keeps the generic message; a whole number > 120 gets a specific message from the new `tooLongMessage()` (requested minutes, the 120-min limit, how much to shorten; values > 24 h shown as "more than 24 hours"). |
| `src/lib/contract.test.ts` | New suite "Issue #2 regression" (R2-1 … R2-6): 121 exact result, 120 boundary, 0/abc/empty generic text, normalised input, very large values, unchanged validation order and fixtures. |
| `docs/` | Before/after screenshots, raw test output, practice report (separate commit, no code). |

## What did NOT change
- Booking rules in `src/lib/availability.ts`, fictional data in `src/data.ts`, types, UI components, dependencies.
- The decision for every input: `available`, `reasonCode` (`INVALID_DURATION`) and `validationError` are the same as before. Only the message text for > 120 is new.

## Test evidence (real output, `docs/evidence/`)
| Stage | Result |
| --- | --- |
| Baseline `main` | 106/106 tests pass; typecheck, lint, build pass |
| New tests on the old code | 3 fail (R2-1, R2-4, R2-5) as expected – they catch the bug |
| After the fix | 112/112 tests pass; typecheck, lint, build pass |

Manual check in the running app: 0, 120, 121, abc, overlap, blocked, adjacent, past start – all as expected, footer "6 bookings · unchanged since page load".

## Screenshots (duration 121, start 12:00, room A-101)
| Before | After |
| --- | --- |
| ![before](https://github.com/kosa999/smart-campus-room-checker/blob/fix/duration-feedback/docs/screenshots/before-121-min.png?raw=true) | ![after](https://github.com/kosa999/smart-campus-room-checker/blob/fix/duration-feedback/docs/screenshots/after-121-min.png?raw=true) |

## Risks
- Low. Message text only; the rule engine is untouched. Tests pin the exact text (intended – the text is the requirement).
- The start/end form still uses the older wording from `availability.ts` ("Booking exceeds the 120-minute maximum…"). Changing it is out of scope (AGENTS.md forbids editing `availability.ts` here); can be a follow-up issue.

## Review
- Human review: requested from Ospanbekov Arystan (@osspanbekov) – approved; merged in `6cfbc04`. **Do not merge before a teammate approves and all checks pass.**
- Simulated AI review (security / performance / tests): see `docs/practice-13/04-ai-review-log.md` and the PR comment.
