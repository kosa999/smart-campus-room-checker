# AGENTS.md - Smart Campus Room Availability

## Purpose
Small React + TypeScript (Vite) app. A student picks a room and a time interval and sees whether the room is available.
A deterministic rules engine decides. An optional "Explain availability" feature turns the finished result into a short text using a **mock** LLM adapter (no network, no API key).

## Architecture (source of truth first)
- `src/lib/availability.ts` - pure rules engine (`checkAvailability`). **Source of truth for the decision.** Do not change rules without being asked.
- `src/lib/request.ts` - pure form parsing (`parseCheckRequest`, `getDurationMinutes`, `isCheckStale`).
- `src/lib/explain.ts` - explanation feature: input validation, mock adapter, output validation, timeout, deterministic fallback. Returns text only; never changes a decision.
- `src/components/*` - UI (`RoomChecker` holds state; `ResultPanel`, `ExplainPanel`, `RoomSelect`, `BookingTimeline` are presentational).
- `src/data.ts`, `src/types.ts` - sample rooms/bookings and types.
- Tests: `src/lib/*.test.ts` (Vitest). Untrusted data: user input and any model output.

## Setup and safe commands (allowed without asking)
```
npm install        # only installs what package-lock.json already pins
npm test           # vitest run
npm run typecheck  # tsc --noEmit -p tsconfig.app.json
npm run lint
npm run build
npm run dev        # local dev server only
```
Read-only inspection (`ls`, `cat`, `grep`, `git diff`, `git status`) is always fine.

## Acceptance criteria that must stay true
1. AC1 Availability rules in `availability.ts` are unchanged; existing tests keep passing.
2. AC2 Explanation never contradicts the status and never contains invented times, names or instructions.
3. AC3 Invalid explain input is rejected before any adapter call.
4. AC4 Any adapter failure (timeout 2 s in UI, error, invalid output) gives a labeled deterministic fallback; `explainAvailability` never throws.
5. AC5 UI shows generated text as "not a booking confirmation"; a result is hidden when the room or current-time reference changes after the check.

## Coding conventions
- TypeScript strict, no `any`. Keep logic in `src/lib` as pure functions; components only render and hold state.
- Reuse `parseCheckRequest` / `getDurationMinutes`; do not duplicate validation in components.
- Tailwind classes, lucide-react icons only. No new UI libraries.
- Every behavior change needs a test written first or alongside it; fix a bug -> add a test that fails without the fix.

## Forbidden actions
- No secrets, API keys, tokens or real personal data in code, tests, logs or commits. Never read or create `.env` files.
- No production deployment, publishing, or network calls to real LLM/API services. The adapter stays a mock unless a human approves.
- No destructive commands: `rm -rf`, `git reset --hard`, `git push --force`, deleting tests, truncating files.
- No adding, removing or upgrading dependencies without human review (explain why, show the diff of `package.json` and lockfile).
- Do not weaken or delete tests or lint rules to make checks pass.
- Do not edit `availability.ts` rules, `dist/` or `package-lock.json` by hand.

## Review gates
Before saying a task is done: run `npm test`, `npm run typecheck`, `npm run lint`, `npm run build` and report the real output (pass/fail counts). If a command was not run, say so. A human reviews and approves the diff before merge or deploy.
