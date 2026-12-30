# Approval candidate timeout implementation plan

> **For agentic workers:** Use superpowers:executing-plans to implement this plan task by task. Steps use checkbox syntax.

**Goal:** A validation failure cannot make a one-article request exhaust the 270-second worker limit by trying many titles; the next call continues with a fresh title and failed API usage remains visible.

**Architecture:** Cap each worker invocation to one candidate. Keep rejected candidates in the existing retry queue with their validation errors; return a continuation status to the Codex script so it requests the next fresh candidate. Record validation-failure API usage separately from successful article count in the existing usage ledger.

**Tech Stack:** Node.js ESM, node:test, WordPress worker script, Codex loader manifest.

**Spec:** The approved solution in the preceding conversation: bounded candidate attempts, error detail, checkpointed continuation, failed-attempt cost recording, and no duplicate title or schedule changes.

## Global Constraints

- Only `seongsung54-maker/sse` is the source repository.
- Keep the three validation-and-repair cycles per manuscript.
- Never publish a manuscript that failed validation.
- Preserve successful article counts and site timing.

## Review Focus

- One requested article with many invalid candidates returns after one candidate.
- Held titles are excluded from the next fresh selection.
- Failed-attempt costs change budget estimates but not successful article count.
- A worker timeout does not reuse the interrupted title.
- The loader manifest pins a commit with the new files.

### Task 1: Bound title attempts

- [x] Write and run a failing test for one-candidate worker selection and held-title exclusion.
- [x] Limit selection to one candidate; return held-title details and a continuation result.
- [x] Run focused tests.

### Task 2: Account for failed generation

- [x] Write and run a failing ledger test for failed API usage without increasing article count.
- [x] Record validation-failure usage before placing the manuscript on hold.
- [x] Run focused tests.

### Task 3: Continue and deploy safely

- [x] Update the agent script to continue after validation hold, with a bounded retry guard.
- [x] Run repository tests and syntax checks.
- [x] Commit code, update the loader manifest to pin that commit, and verify GitHub content.
