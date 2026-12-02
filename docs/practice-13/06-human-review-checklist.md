# Practice #13 – Human review checklist (for the teammate reviewer)

**Reviewer for PR #3:** Ospanbekov Arystan (@osspanbekov) · **Author:** Makametzhanov Eskender (@kosa999)

The reviewer works **independently**: read the diff and the linked issues yourself, run the tests yourself and write
your own comments. The author must not approve their own PR.

## How to review

```bash
git fetch origin
git checkout fix/duration-feedback
npm ci            # or npm install
npm test && npm run typecheck && npm run lint && npm run build
npm run dev       # try durations 0, 120, 121 and 150 in the "Practice #12" form
```

## Checklist (from the lesson's code review checklist)

- [ ] **Correctness** – does the change satisfy Issue #1 AC-1.1 … AC-1.5? Is 121 still rejected and 120 still accepted?
- [ ] **Scope** – only `contract.ts` / `contract.test.ts` changed in code; `availability.ts`, `data.ts`, reason codes untouched?
- [ ] **Tests** – do the new tests fail without the fix (see `docs/evidence/05`) and pass with it? Any missing case or weak assertion?
- [ ] **Security** – no secrets, no new dependencies, no raw user input echoed in messages?
- [ ] **Readability** – clear names, short functions, comments explain *why*?
- [ ] **Evidence** – real test output and before/after screenshots attached?

## What to post on the PR

1. At least **two substantive comments or questions** (inline on a line of the diff is best).
2. A final decision with a reason: **Approve**, **Request changes** or **Comment/Reject**.
3. If you request changes, the author answers each comment and pushes an update; you re-check and decide again.
