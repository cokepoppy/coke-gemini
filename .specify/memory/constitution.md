<!--
Sync Impact Report
- Version change: N/A -> 1.0.0
- Modified principles: N/A (initial adoption)
- Added sections: Core Principles (8 principles), Workflow & Verification,
  Review Expectations, Governance
- Removed sections: None
- Templates requiring updates: ✅ .specify/templates/plan-template.md;
  ✅ .specify/templates/spec-template.md; ✅ .specify/templates/tasks-template.md
- Follow-up TODOs: None
-->
# Gemini UI Clone Constitution

## Core Principles

### I. Type Safety & Code Quality
- TypeScript MUST remain strict; no `any` escapes.
- Complex logic MUST include minimal intent comments.
- Components and functions MUST follow single responsibility.
Rationale: strict types and clear responsibilities prevent regressions and speed reviews.

### II. Structural Consistency & Reuse
- Keep the existing Vite + React + TypeScript structure.
- Reuse `components/` instead of duplicating UI logic.
- Styles and layout MUST match the existing UI language.
Rationale: consistent structure and reuse reduce duplication and keep UX coherent.

### III. Dependency Discipline
- New dependencies MUST include a justification for why existing options are insufficient.
- Prefer standard library and lightweight libraries.
- Avoid introducing large UI frameworks.
Rationale: dependency restraint minimizes bundle size and long-term maintenance risk.

### IV. Performance & First-Load Experience
- Avoid unnecessary re-renders; optimize only when measurable.
- List rendering MUST use stable keys and plan for virtualization as scale grows.
- First paint is priority; loading states MUST be explicit.
Rationale: responsiveness and clarity protect the core user experience.

### V. Data & State Boundaries
- Prefer local state and props; use global state only for true cross-component sharing.
- Async flows MUST be cancellable or retryable.
Rationale: tight state scope reduces coupling and improves reliability.

### VI. Interaction Feedback & Usability
- Key actions MUST provide feedback and error messaging.
- Default copy MUST be clear and actionable.
- Do not hide critical functionality behind obscure interactions.
Rationale: predictable feedback and clarity reduce user error.

### VII. Testing & Verification
- Every change MUST list verification steps.
- Critical logic MUST have a minimal viable test or reproducible manual verification.
Rationale: explicit verification keeps changes safe and reviewable.

### VIII. Documentation & Recordkeeping
- Architecture or process changes MUST update `docs/`.
- README run steps and dependency requirements MUST remain accurate.
Rationale: up-to-date docs prevent operational drift.

## Workflow & Verification

- Each change MUST include concrete verification steps (commands or manual steps).
- Dependency changes MUST document rationale and impact in the change record.
- If a change alters flow or architecture, update `docs/` in the same change set.

## Review Expectations

- Reviewers MUST verify compliance with all Core Principles.
- Exceptions require explicit approval and a documented follow-up plan.

## Governance

- This constitution supersedes local conventions and applies to code, specs, and docs.
- Amendments require updating this file, including a Sync Impact Report, and review.
- Versioning follows semantic rules: MAJOR for incompatible governance changes,
  MINOR for new/expanded principles, PATCH for clarifications.
- Compliance is checked in plans/tasks and during code review.
- Runtime guidance references: `README.md` and `docs/spec-kit-plan.md`.

**Version**: 1.0.0 | **Ratified**: 2026-01-22 | **Last Amended**: 2026-01-22
