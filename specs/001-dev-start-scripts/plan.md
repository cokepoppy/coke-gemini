# Implementation Plan: One-Click Dev Setup

**Branch**: `001-dev-start-scripts` | **Date**: 2026-01-22 | **Spec**: `specs/001-dev-start-scripts/spec.md`
**Input**: Feature specification from `/specs/001-dev-start-scripts/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command. See `.specify/templates/commands/plan.md` for the execution workflow.

## Summary

Provide one-click install + start scripts that handle port cleanup, WSL hot reload,
and unified logging, plus MySQL container configuration and clear OAuth2/API key
setup guidance.

## Technical Context

<!--
  ACTION REQUIRED: Replace the content in this section with the technical details
  for the project. The structure here is presented in advisory capacity to guide
  the iteration process.
-->

**Language/Version**: Node.js scripts (bash)  
**Primary Dependencies**: npm, Docker, WSL-compatible process management  
**Storage**: logs/ directory; MySQL (Docker)  
**Testing**: Manual verification of startup, logging, and OAuth2 flow  
**Target Platform**: WSL + Linux shell  
**Project Type**: Web application (front + backend)  
**Performance Goals**: Cold start < 5 minutes  
**Constraints**: Must kill ports before start; logs must persist to logs/  
**Scale/Scope**: Single repo onboarding and local dev workflow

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

Gate status: pass (no violations).

## Project Structure

### Documentation (this feature)

```text
specs/[###-feature]/
├── plan.md              # This file (/speckit.plan command output)
├── research.md          # Phase 0 output (/speckit.plan command)
├── data-model.md        # Phase 1 output (/speckit.plan command)
├── quickstart.md        # Phase 1 output (/speckit.plan command)
├── contracts/           # Phase 1 output (/speckit.plan command)
└── tasks.md             # Phase 2 output (/speckit.tasks command - NOT created by /speckit.plan)
```

### Source Code (repository root)
<!--
  ACTION REQUIRED: Replace the placeholder tree below with the concrete layout
  for this feature. Delete unused options and expand the chosen structure with
  real paths (e.g., apps/admin, packages/something). The delivered plan must
  not include Option labels.
-->

```text
backend/
front/
shared/
logs/
scripts/
```

**Structure Decision**: Use top-level `scripts/` for one-click tooling and
`logs/` for centralized service output.

Post-design constitution check: pass (no violations).

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

No constitution violations identified.
