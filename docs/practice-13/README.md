# Practice #13 – Team Workflow and Collaboration (submission)

**Student (author):** Makametzhanov Eskender (@kosa999) · **Reviewer (teammate):** Ospanbekov Arystan (@osspanbekov) · **Course:** AI-driven Software Engineering, Lesson #13

## Submission details

| Required item | Value / where |
| --- | --- |
| Repository | [kosa999/smart-campus-room-checker](https://github.com/kosa999/smart-campus-room-checker) |
| Baseline commit | [`1d8889d`](https://github.com/kosa999/smart-campus-room-checker/commit/1d8889de3d2a013f7a209056b5b21071b6e70501) – "chore: baseline Smart Campus Room Checker from bolt.new export" |
| Final commit on `main` (the change) | [`6cfbc04`](https://github.com/kosa999/smart-campus-room-checker/commit/6cfbc0449b6959c272395137bb4df797d64463b5) – "Merge pull request #3 from kosa999/fix/duration-feedback" |
| Issues | [#1](https://github.com/kosa999/smart-campus-room-checker/issues/1) Improve feedback for invalid duration > 120 (`bug`) · [#2](https://github.com/kosa999/smart-campus-room-checker/issues/2) Add a regression test for 121 minutes (`tests`) – both **closed by PR #3**. Follow-up from the review: [#4](https://github.com/kosa999/smart-campus-room-checker/issues/4) (`enhancement`, open). Texts and acceptance criteria: [01-issues.md](01-issues.md) |
| Feature branch | `fix/duration-feedback` |
| Pull request | [PR #3](https://github.com/kosa999/smart-campus-room-checker/pull/3) – **merged** after approval; description in [02-pull-request.md](02-pull-request.md) |
| Human review evidence | PR #3: **Approve** by Ospanbekov Arystan (@osspanbekov) with 2 inline comments (`contract.ts:84`, `contract.test.ts:114`), author replies, both conversations resolved – see "Human review" below |
| Test table (expected vs observed) | [03-test-results.md](03-test-results.md), raw output in `docs/evidence/` |
| AI review log | [04-ai-review-log.md](04-ai-review-log.md) (also posted as a PR #3 comment) |
| Background-agent safeguards plan | [05-background-agent-task.md](05-background-agent-task.md) (also posted on Issue #2) |
| Reflection | below |

## Evidence matrix (issue → branch → commit → PR → reviewer → test result)

| Issue | Branch | Commits | PR | Reviewer | Test result | Status |
| --- | --- | --- | --- | --- | --- | --- |
| #1 duration > 120 feedback | `fix/duration-feedback` | `93d8bb3` fix, `b4eaf01` review follow-up | #3 | Ospanbekov Arystan (@osspanbekov) – Approved | 113/113 pass; typecheck, lint, build pass | Merged in `6cfbc04`, issue closed |
| #2 regression test 121 min | `fix/duration-feedback` | `5afa913` tests | #3 | Ospanbekov Arystan (@osspanbekov) – Approved | new tests fail before fix (3), pass after | Merged in `6cfbc04`, issue closed |
| #4 align start/end message (from review) | – | – | – | – | – | Open follow-up |

Merge gate (branch protection on `main`): pull request required, 1 approving review, stale approvals dismissed on new
commits, all conversations resolved, no bypass (also for the owner), no force pushes. PR #3 was blocked
("Review required") until Ospanbekov Arystan approved and both conversations were resolved; the full suite was re-run
on the final commit before merging (113/113).

## Human review (Ospanbekov Arystan, @osspanbekov)

| # | Where | Reviewer comment (summary) | Author response | Outcome |
| --- | --- | --- | --- | --- |
| R1 | `src/lib/contract.ts:84` | For 121 min the duration form now says "Duration is too long…", but the start/end form still shows the old text from `availability.ts` – two different messages for one rule. Open a separate issue? | Agreed and verified (`availability.ts:55`). Not changed in this PR: `AGENTS.md` forbids editing `availability.ts` without a request and `explain.ts` depends on the "Booking exceeds" prefix (test E23). | Follow-up **Issue #4** created; conversation resolved |
| R2 | `src/lib/contract.test.ts:114` | R2-1 compares the whole message, so any wording change (e.g. "min" → "minutes") breaks it. Check only key parts? | Kept the exact comparison: the message text is the requirement of #1 (AC-1.2); a partial check would miss a dropped "120 min" limit; the decision itself is checked separately (T5, R2-6). Code not changed so the approval stays valid. | Accepted trade-off; conversation resolved |

Decision: **Approve** – "Ran locally: npm test 113 passed. Checked 0, 120 and 121 in the UI, everything works as described."

## Reflection

- **What the workflow prevented:** writing the regression test first showed that the old code passed the existing
  `T5` test even though the message was unhelpful – the old test only checked the reason code. Without Issue #2 the
  bug could come back unnoticed.
- **What the AI review added:** one real edge case (a 300+ digit duration became `Infinity` and showed the generic
  message). It was only accepted after a probe reproduced it. Four AI hypotheses were checked and turned out false,
  which shows why AI claims must be verified and not copied into the PR.
- **What the human review added:** Ospanbekov Arystan independently re-ran the tests and checked the UI instead of trusting the
  logs, and noticed a user-facing inconsistency the author and the AI review had classified as "out of scope" only:
  the two forms now show different text for the same 120-minute rule. Instead of widening the PR (and touching the
  protected rules file), it became a tracked follow-up (Issue #4). The second review question made the trade-off of exact-string
  tests explicit and documented in the PR.
- **Process:** issues before code, one branch, small commits that reference issues, no pushes to `main`, and a
  branch-protection merge gate (approval + resolved conversations) kept the change small (2 code files) and traceable
  from issue to merge.
