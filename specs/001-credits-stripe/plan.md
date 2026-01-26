# Implementation Plan: Points & Payments

**Branch**: `001-credits-stripe` | **Date**: 2026-01-23 | **Spec**: /mnt/d/home/coke-gemini-v2/specs/001-credits-stripe/spec.md
**Input**: Feature specification from `/specs/001-credits-stripe/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command. See `.specify/templates/commands/plan.md` for the execution workflow.

## Summary

Introduce a points ledger tied to each user, enforce point deduction on PPT
creation, and add a purchase flow so users can buy points. The backend will expose
balance, history, and purchase endpoints plus a payment webhook; the frontend will
add a points page and purchase UI. Concurrency-safe deductions and idempotent
payment handling prevent double charges and negative balances.

## Technical Context

**Language/Version**: TypeScript 5.8 (Node 22.x), React 19.2, Vite 6.2  
**Primary Dependencies**: Express, mysql2, passport, @google/genai, Stripe SDK  
**Storage**: MySQL (Docker container)  
**Testing**: Manual verification steps (no automated test framework in repo)  
**Target Platform**: Web app + Node.js backend on Linux/WSL  
**Project Type**: Web application (frontend + backend)  
**Performance Goals**: Balance fetch < 500ms; points check and deduction < 200ms
p95; purchase confirmation reflected within 1 minute  
**Constraints**: Strict TypeScript, no `any`, reuse existing components and UI
style; avoid heavy UI frameworks; ensure idempotency for payments/deductions  
**Scale/Scope**: 10k users, ~100 concurrent sessions, single-region deployment

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- Type safety and code quality: strict TypeScript, no `any`, SRP, intent comments.
- Structure: keep Vite + React + TypeScript layout, reuse `components/`, consistent UI.
- Dependencies: justify new deps, prefer lightweight, avoid large UI frameworks.
- Performance: avoid unnecessary re-renders, stable list keys, plan virtualization as needed,
  explicit loading states.
- Data/state: local state and props first, global only when shared, async cancel/retry.
- Interaction: key actions have feedback and errors, clear copy, no hidden critical flows.
- Testing/verification: list verification steps; critical logic has tests or manual repro.
- Documentation: update `docs/` for architecture/process changes; README stays accurate.

## Project Structure

### Documentation (this feature)

```text
specs/001-credits-stripe/
├── plan.md              # This file (/speckit.plan command output)
├── research.md          # Phase 0 output (/speckit.plan command)
├── data-model.md        # Phase 1 output (/speckit.plan command)
├── quickstart.md        # Phase 1 output (/speckit.plan command)
├── contracts/           # Phase 1 output (/speckit.plan command)
└── tasks.md             # Phase 2 output (/speckit.tasks command - NOT created by /speckit.plan)
```

### Source Code (repository root)

```text
backend/
├── src/
│   ├── api/             # points + purchase endpoints
│   ├── models/          # points ledger models
│   ├── services/        # points, payments, ppt generation integration
│   └── middleware/

front/
├── src/
│   ├── components/      # reuse existing UI components
│   ├── services/        # API client calls for points/payment
│   └── App.tsx

shared/
└── types/               # shared data contracts
```

**Structure Decision**: Use the existing frontend/backend split under `front/` and
`backend/` with shared types in `shared/`.

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| None | N/A | N/A |
