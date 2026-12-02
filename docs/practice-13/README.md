# Practice #13 – Team Workflow and Collaboration (submission)

**Student:** Makametzhanov Eskender · **Reviewer (teammate):** Ospanbekov Arystan (@osspanbekov) · **Course:** AI-driven Software Engineering, Lesson #13

## Submission details

| Required item | Value / where |
| --- | --- |
| Repository | [kosa999/smart-campus-room-checker](https://github.com/kosa999/smart-campus-room-checker) |
| Baseline commit | [`1d8889d`](https://github.com/kosa999/smart-campus-room-checker/commit/1d8889de3d2a013f7a209056b5b21071b6e70501) – "chore: baseline Smart Campus Room Checker from bolt.new export" |
| Final commit on `main` | `{{FINAL_SHA}}` (after merge) |
| Issues | #1 Improve feedback for invalid duration > 120 · #2 Add a regression test for 121 minutes – texts, owners, labels and acceptance criteria in [01-issues.md](01-issues.md) |
| Feature branch | `fix/duration-feedback` |
| Pull request | [PR #3](https://github.com/kosa999/smart-campus-room-checker/pull/3) – description in [02-pull-request.md](02-pull-request.md) |
| Human review evidence | PR conversation (teammate comments, author replies, decision) – screenshot `{{REVIEW_SCREENSHOT}}` |
| Test table (expected vs observed) | [03-test-results.md](03-test-results.md), raw output in `docs/evidence/` |
| AI review log | [04-ai-review-log.md](04-ai-review-log.md) (also posted as a PR comment) |
| Background-agent safeguards plan | [05-background-agent-task.md](05-background-agent-task.md) (also posted on Issue #2) |
| Reflection | below |

## Evidence matrix (issue → branch → commit → PR → reviewer → test result)

| Issue | Branch | Commits | PR | Reviewer | Test result | Status |
| --- | --- | --- | --- | --- | --- | --- |
| #1 duration > 120 feedback | `fix/duration-feedback` | `93d8bb3` fix, `b4eaf01` review follow-up | #3 | Ospanbekov Arystan (@osspanbekov) | 112/112 pass, 113/113 after follow-up | Open – waiting for teammate approval |
| #2 regression test 121 min | `fix/duration-feedback` | `5afa913` tests | #3 | Ospanbekov Arystan (@osspanbekov) | new tests fail before fix (3), pass after | Open – waiting for teammate approval |

Merge gate: all checks pass **and** a teammate approves. If a gate fails, the PR stays open with "NO MERGE" and the blocker.

## Reflection (draft – edit after the real review)

- **What the workflow prevented:** writing the regression test first showed that the old code passed the existing
  `T5` test even though the message was unhelpful – the old test only checked the reason code. Without Issue #2 the
  bug could come back unnoticed.
- **What the AI review added:** one real edge case (a 300+ digit duration became `Infinity` and showed the generic
  message). It was only accepted after a probe reproduced it. Four AI hypotheses were checked and turned out false,
  which shows why AI claims must be verified and not copied into the PR.
- **What the human review added:** `{{FILL IN after your teammate's comments – e.g. a question they asked, what you changed}}`.
- **Process:** issues before code, one branch, small commits that reference issues, no pushes to `main`, and a
  human approval gate kept the change small (2 code files) and traceable from issue to merge.
