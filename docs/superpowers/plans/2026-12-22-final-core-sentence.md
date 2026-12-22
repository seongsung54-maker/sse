# Final Core Sentence Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the forced final H2 with one title-specific core sentence at the end of every generated article.

**Architecture:** The article repair layer removes the deprecated final heading and ensures one terminal paragraph exists. The prompt requests that sentence from the model, while validation rejects the old heading and FAQ-style endings.

**Tech Stack:** Node.js, Gutenberg-compatible HTML, OpenAI Responses API.

**Spec:** Approved chat design: no `이 글에서 기억할 핵심 포인트` H2; end with one title-specific core sentence; no FAQ ending.

## Global Constraints

- Keep existing article validation, repetition checks, and WordPress save flow.
- Do not allow the deprecated H2 text anywhere in generated content.
- The final paragraph must be a single Korean declarative sentence and must not be a Q&A.

## Review Focus

- Existing article with the old H2 is repaired into a terminal paragraph.
- Article without a final core sentence receives one fallback sentence.
- A question-form or FAQ ending fails validation.
- Other H2 and H3 sections still require body content.
- The new prompt no longer asks the model for the deprecated H2.

### Task 1: Replace final-section repair, prompt, and validation

**Files:**
- Modify: `99_절대_건들지마세요_프로그램파일/scripts/adsense-create-drafts.mjs`

- [ ] Replace the old final H2 validator with terminal core-sentence validation.
- [ ] Replace the old H2 repair helpers with a helper that removes the deprecated heading and guarantees one terminal paragraph.
- [ ] Update the generation prompt to request a title-specific one-sentence ending without a heading.
- [ ] Verify the repository source contains no rule that requires the deprecated heading and that the new terminal-sentence checks are present.
