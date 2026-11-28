# Approval Title Failover Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Continue a requested approval-article batch after a title fails all three validation-repair cycles.

**Architecture:** The generator keeps failed titles in the existing retry queue and continues its preselected unique-title list. The wrapper returns a clear failure only when no remaining eligible title can be saved.

**Tech Stack:** Node.js ESM, WordPress REST API, OpenAI API.

**Spec:** docs/superpowers/specs/2026-11-28-approval-title-failover-design.md

## Global Constraints
- A title gets at most three complete validation-repair cycles.
- Failed titles are preserved in the retry queue and are not counted as saved.
- Existing WordPress posts are never edited or deleted.
- Only a verified WordPress post ID and allowed status counts as a success.

## Review Focus
- A failed first title must not prevent a later clean title from fulfilling a one-item request.
- Multiple failed titles must not repeat OpenAI generation for the same title in one run.
- Existing WordPress titles must be skipped before any generation.
- A batch with no eligible title must return the stored failure context.
- Public publication must occur only after storage and post-status verification.

### Task 1: Continue after validation hold

**Files:**
- Modify: `99_절대_건들지마세요_프로그램파일/scripts/adsense-create-drafts.mjs`

- [ ] Replace the one-item early break after a validation hold with continuation to the next already-selected title.
- [ ] Keep the retry-queue write and non-success result record intact.
- [ ] Verify the success-count guard still stops exactly at the requested saved-post count.

### Task 2: Surface an exhausted-batch hold

**Files:**
- Modify: `앱/승인글.mjs`

- [ ] Parse validation-hold output separately from ordinary skips.
- [ ] Return a failure with the stored validation context only when no post was saved and no eligible title remains.
- [ ] Preserve the existing successful post evidence and cost reporting path.

### Task 3: Verify source invariants

**Files:**
- Verify: `99_절대_건들지마세요_프로그램파일/scripts/adsense-create-drafts.mjs`
- Verify: `앱/승인글.mjs`

- [ ] Confirm no validation-hold branch breaks a positive-limit batch before the next title.
- [ ] Confirm retry-queue storage remains present.
- [ ] Confirm a saved post remains the only success evidence.
