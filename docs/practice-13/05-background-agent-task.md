# Practice #13 – Background-agent task (hypothetical) for Issue #2

This is a **design only**. No paid or cloud background agent was used. It describes how a background coding agent
could safely do Issue #2 ("Add a regression test for a 121-minute request") and hand the result back for human review.

## 1. Task prompt given to the agent

> You are working in the repository `smart-campus-room-checker` on a new branch `agent/issue-2-regression-test`
> created from the latest `main`. Goal: add regression tests for Issue #2 in `src/lib/contract.test.ts` that check the
> feedback for a 121-minute duration (exact result object), the 120-minute boundary (still Available), 0 / non-numeric
> / empty input (generic message unchanged), very large values, unchanged validation order and unchanged fixture data.
> Use only the fictional data in `src/data.ts`. Do not change booking rules. Follow `AGENTS.md`.
> Run `npm test`, `npm run typecheck`, `npm run lint`, `npm run build` and report the real output.
> Return: the branch, the diff, the four logs and a pull-request description. Do not merge.

## 2. Boundaries

| Area | Allowed | Forbidden |
| --- | --- | --- |
| Files – write | `src/lib/contract.test.ts` (and `src/lib/contract.ts` only if a test reveals a message bug, explained in the PR) | `src/lib/availability.ts`, `src/data.ts`, `src/types.ts`, `package.json`, `package-lock.json`, configs, CI files, `AGENTS.md`, any `.env*` |
| Files – read | whole repository | files outside the repository, home directory, credential stores |
| Commands | `git status/diff/log/add/commit`, `git push origin agent/issue-2-regression-test`, `npm ci`, `npm test`, `npx vitest run <file>`, `npm run typecheck`, `npm run lint`, `npm run build` | `npm install <pkg>` / dependency changes, `git push` to `main`, `git push --force`, `git reset --hard`, `rm -rf`, deleting or skipping tests, editing lint rules |
| Network | package registry for `npm ci` only | real LLM/API calls, production URLs, deployment, publishing |
| Secrets | none needed – the task uses fictional data only | reading, creating or printing tokens, keys or `.env` files |
| Runtime / sandbox | isolated container or VM, Node 18+ (tested with 24), clean checkout, no access to production systems; 30 min wall-clock limit, max 3 fix-and-retest attempts | running the dev server on a public port, long-running processes after the task |
| Git permissions | push to its own `agent/*` branch, open a **draft** PR | merge, approve its own PR, change branch protection, write to `main` |

## 3. Required output (what the agent must return)

1. Branch `agent/issue-2-regression-test` with small commits that reference `#2`
2. `git diff main...agent/issue-2-regression-test` (expected: only `src/lib/contract.test.ts`)
3. Logs of `npm test` (with the new test names), `npm run typecheck`, `npm run lint`, `npm run build` – real output, pass/fail counts
4. Proof the tests are meaningful: output of the new tests run against the **unfixed** message code (they must fail)
5. Draft PR into `main` with: problem, changed files, test evidence, risks, "Refs #2", and a list of anything not done

## 4. Human approval gate

1. The author checks the diff is limited to the allowed files and contains no secrets or unrelated changes.
2. A teammate reruns `npm ci && npm test` locally (does not trust the agent's logs alone) and reviews the assertions
   (are they strong enough? any missing boundary?).
3. Every agent claim in the PR is marked confirmed / unverified / unsupported before approval.
4. Only after CI is green **and** a human teammate approves, a human clicks Merge. The agent never merges or deploys.
5. If any gate fails: leave the PR open as draft, write "NO MERGE" with the blocker and next steps.

## 5. Rollback

- Before merge: close the PR and delete the `agent/*` branch – `main` is untouched.
- After merge: `git revert <merge-commit>` in a new branch → PR → review → merge (no force-push, no history rewrite).
- Because the change touches tests only (and at most message text), a revert cannot change booking decisions or data.
