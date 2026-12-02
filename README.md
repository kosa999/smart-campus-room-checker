# Smart Campus Room Availability Checker

React + TypeScript + Vite single-page app that checks whether a campus room is free for a time interval.
All rooms and bookings are **fictional sample data** (`src/data.ts`); there is no backend, no login and no real personal data.

- Booking rules live in `src/lib/availability.ts` (pure functions, the source of truth for every decision).
- `src/lib/contract.ts` is the Practice #12 "start time + duration" contract used by the duration form.
- `src/lib/explain.ts` is an optional "Explain availability" feature that uses a **mock** adapter only (no network, no API key).

## Booking rules (acceptance criteria)

| ID  | Rule |
| --- | ---- |
| AC1 | Start time is in the future (strictly after the "current time" reference); interval inside 00:00–24:00 |
| AC2 | Duration is > 0 and ≤ 120 minutes |
| AC3 | Overlapping bookings are unavailable (touching ends such as 10:00–11:00 and 11:00–12:00 are allowed) |
| AC4 | A blocked room is unavailable |
| AC5 | The result is clear and existing bookings are never changed |
| AC6 | Invalid inputs show understandable feedback |

## Prerequisites

- Node.js 18 or newer (tested with Node 24) and npm
- Git

## Setup

```bash
git clone <repository-url>
cd smart-campus-room-checker
npm install
```

## Run the app

```bash
npm run dev        # starts Vite on http://localhost:5173
```

## Tests and checks

```bash
npm test           # runs all Vitest suites once (vitest run)
npm run typecheck  # tsc --noEmit -p tsconfig.app.json
npm run lint       # eslint .
npm run build      # production build into dist/
```

Run a single suite, for example the contract tests:

```bash
npx vitest run src/lib/contract.test.ts
```

All four commands must pass before a pull request is merged.

## Project structure

```
src/
  data.ts, types.ts          fictional rooms/bookings and shared types
  lib/availability.ts        booking rules (do not change without an issue)
  lib/request.ts             form parsing for the start/end form
  lib/contract.ts            start time + duration contract (Practice #12)
  lib/explain.ts             mock "explain" feature
  lib/*.test.ts              Vitest suites
  components/                React UI (RoomChecker, DurationChecker, ResultPanel, ...)
docs/                        practice evidence (issues, review logs, test results)
AGENTS.md                    rules for AI coding agents (safe/forbidden commands, review gates)
```

## Team workflow

1. Open an issue first (problem, current vs expected behavior, acceptance criteria, owner, labels).
2. Create a branch per issue, e.g. `fix/duration-feedback`. Never push directly to `main`.
3. Commit small focused changes and reference the issue (`Refs #1`, `Fixes #2`).
4. Open a pull request into `main` with test evidence and request a teammate's review.
5. Merge only after all checks pass **and** a teammate approves. Authors do not approve their own PRs.

## Agents

See `AGENTS.md` for architecture, safe/forbidden commands and review gates for AI agents.
