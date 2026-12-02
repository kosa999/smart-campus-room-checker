# Practice #13 – Issues

Both issues are small on purpose: only feedback text and a regression test change. Booking rules and fictional data stay unchanged.

---

## Issue #1 – Improve feedback for invalid duration > 120 minutes

**Labels:** `bug` · **Owner (assignee):** Makametzhanov Eskender · **Linked:** #2

### Problem
In the "Practice #12 – start time + duration check" form, a duration longer than the 120-minute limit is rejected,
but the message is the same generic text used for `0`, `abc` or an empty field. The user is not told that the
booking is *too long*, how long it was or by how much to shorten it (AC6: invalid inputs need understandable feedback).

### Steps to reproduce
1. `npm install && npm run dev`, open http://localhost:5173
2. In the duration form keep current time 09:15 and room A-101, set start time 12:00 and duration `121`
3. Click **Check (duration)**

### Current behavior
`Invalid input · INVALID_DURATION` – "Duration must be a whole number of minutes from 1 to 120." (`available = false`)

### Expected behavior
`Invalid input · INVALID_DURATION` – a specific message, e.g.
"Duration is too long: 121 min requested. The maximum booking length is 120 min (2 hours), so shorten it by 1 min."

### Acceptance criteria
- [ ] AC-1.1 Duration 121 is still rejected: `available = false`, `reasonCode = INVALID_DURATION`, `validationError = true`
- [ ] AC-1.2 The message says the duration is too long, shows the requested minutes and the 120-minute limit
- [ ] AC-1.3 Duration 120 is still Available; 0, non-numeric and empty input keep the existing generic message
- [ ] AC-1.4 The message is built from the parsed number, never from raw input text; huge values stay readable
- [ ] AC-1.5 No change to booking rules (`availability.ts`), reason codes or fictional data; bookings unchanged after checks

### Out of scope
The start/end form (`RoomChecker`) already says "Booking exceeds the 120-minute maximum (requested 121 min)." and is
driven by `availability.ts`, which must not be changed in this task.

---

## Issue #2 – Add a regression test for a 121-minute request

**Labels:** `tests` · **Owner (assignee):** Makametzhanov Eskender · **Linked:** #1 (tests for it)

### Problem
The existing test `T5 duration = 121 -> validation error` only checks the reason code. If the message regressed back
to the generic text (or the 120-minute boundary moved), no test would fail.

### Acceptance criteria
- [ ] AC-2.1 New tests in `src/lib/contract.test.ts` fail on the old code and pass after #1
- [ ] AC-2.2 Cover 121 (exact result object), 120 (still Available), 0 / non-numeric / empty (generic message unchanged)
- [ ] AC-2.3 Cover normalised input (" 0150 ") and very large values (1441, 23 digits)
- [ ] AC-2.4 Check validation order is unchanged and that `SAMPLE_ROOMS` / `SAMPLE_BOOKINGS` are not mutated
- [ ] AC-2.5 The full suite, typecheck, lint and build pass; output is saved as evidence

### Definition of done (both issues)
Branch `fix/duration-feedback` → PR into `main` that links #1 and #2 → all checks pass → a teammate approves → merge.
