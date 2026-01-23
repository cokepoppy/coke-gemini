# Phase 0 Research: One-Click Dev Setup

## Decision 1: One-click entrypoint

- Decision: Provide a single shell script in `scripts/dev-start.sh` that installs
  dependencies and starts both services.
- Rationale: Keeps onboarding consistent and minimizes manual steps.
- Alternatives considered: Separate scripts for front/backend only (more manual).

## Decision 2: Port cleanup strategy

- Decision: Use `lsof`/`fuser` to detect and terminate processes on configured
  ports before start.
- Rationale: Works reliably in WSL and Linux shells.
- Alternatives considered: Manual port cleanup (error-prone).

## Decision 3: Unified logging

- Decision: Pipe frontend and backend output to `logs/front.log` and
  `logs/backend.log`.
- Rationale: Centralized logs help with feedback and debugging.
- Alternatives considered: Console-only output (harder to share).

## Decision 4: WSL hot reload

- Decision: Ensure scripts use `npm run dev` for both apps and rely on existing
  Vite/tsx watchers, which work in WSL.
- Rationale: No additional tooling required.
- Alternatives considered: Custom file watchers (extra maintenance).

## Decision 5: MySQL container configuration

- Decision: Provide a local Docker run/config script that uses the existing
  image and standard env vars.
- Rationale: Reuses local image and keeps setup simple.
- Alternatives considered: Docker Compose (heavier for this scope).
