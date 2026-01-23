# Phase 0 Research: Auto Build Loop

## Decision 1: Loop orchestration

- Decision: Implement a bash wrapper that runs build + start commands and inspects
  exit status for retries.
- Rationale: Keeps tooling lightweight and consistent with existing scripts.
- Alternatives considered: Node-based runner (extra dependencies).

## Decision 2: Log handling

- Decision: Append build output to `logs/build.log` and keep runtime logs separate.
- Rationale: Easy to separate build vs runtime errors.
- Alternatives considered: Single combined log (harder to filter).

## Decision 3: Retry strategy

- Decision: Limit retries via config and stop on success.
- Rationale: Avoid infinite loops while still allowing transient recovery.
- Alternatives considered: Infinite retries (risk of runaway loop).
