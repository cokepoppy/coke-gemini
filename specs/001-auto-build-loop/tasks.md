---

description: "Task list for auto build loop"
---

# Tasks: Auto Build Loop

**Input**: Design documents from `/specs/001-auto-build-loop/`
**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/

**Tests**: Include tests for critical logic or shared behavior. If tests are not
feasible, add reproducible manual verification tasks. Every user story MUST
include at least one verification task.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure

- [x] T001 Create `logs/build.log` and ensure `logs/.gitkeep` stays tracked
- [x] T002 [P] Update `scripts/README.md` to document build-loop commands
- [x] T003 [P] Add root `package.json` script `build:loop` to run `scripts/build-loop.sh`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [x] T004 Add build loop settings to `scripts/config.sh` (retry limit, delay, build log path)
- [x] T005 [P] Add helper `scripts/lib/build.sh` to run front/back build commands and return status
- [x] T006 [P] Add helper `scripts/lib/logs.sh` to append to `logs/build.log`

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - Automated build and restart (Priority: P1) 🎯 MVP

**Goal**: A single command builds and starts both services.

**Independent Test**: Run the loop and confirm builds and services start.

### Verification for User Story 1

- [ ] T007 [US1] Manual: run `./scripts/build-loop.sh` and confirm build + start succeed

### Implementation for User Story 1

- [x] T008 [US1] Implement `scripts/build-loop.sh` to run build then `scripts/dev-start.sh`

**Checkpoint**: User Story 1 is functional and testable independently

---

## Phase 4: User Story 2 - Log-driven error inspection (Priority: P2)

**Goal**: Build and runtime errors are captured in logs.

**Independent Test**: Trigger a build failure and confirm it appears in logs.

### Verification for User Story 2

- [ ] T009 [US2] Manual: create a build error and confirm `logs/build.log` contains it

### Implementation for User Story 2

- [x] T010 [US2] Append build output to `logs/build.log` from `scripts/build-loop.sh`

**Checkpoint**: User Story 2 is functional and testable independently

---

## Phase 5: User Story 3 - Auto-retry loop (Priority: P3)

**Goal**: The loop retries on build failure up to a limit.

**Independent Test**: Introduce a temporary failure and confirm it retries and stops after success.

### Verification for User Story 3

- [ ] T011 [US3] Manual: simulate a failure, fix it, and confirm retry stops on success

### Implementation for User Story 3

- [x] T012 [US3] Add retry limit + delay handling in `scripts/build-loop.sh`

**Checkpoint**: All user stories are independently functional

---

## Phase N: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories

- [x] T013 [P] Update `specs/001-auto-build-loop/quickstart.md` with build-loop steps
- [ ] T014 Run quickstart validation steps in `specs/001-auto-build-loop/quickstart.md`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Stories (Phase 3+)**: All depend on Foundational phase completion
  - User stories can then proceed in parallel (if staffed)
  - Or sequentially in priority order (P1 → P2 → P3)
- **Polish (Final Phase)**: Depends on all desired user stories being complete

### User Story Dependencies

- **User Story 1 (P1)**: Can start after Foundational (Phase 2) - No dependencies on other stories
- **User Story 2 (P2)**: Can start after Foundational (Phase 2) - Depends on build loop entrypoint
- **User Story 3 (P3)**: Can start after Foundational (Phase 2) - Depends on build loop entrypoint

### Within Each User Story

- Verification tasks run after implementation tasks
- Helpers before build-loop entrypoint
- Docs updates after scripts finalize

### Parallel Opportunities

- T002 and T003 can run in parallel
- T005 and T006 can run in parallel

---

## Parallel Example: User Story 1

```bash
# Launch in parallel (separate files)
Task: "Add scripts/lib/build.sh"
Task: "Add scripts/lib/logs.sh"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational (CRITICAL - blocks all stories)
3. Complete Phase 3: User Story 1
4. **STOP and VALIDATE**: Run verification tasks for User Story 1
5. Deliver build loop entrypoint

### Incremental Delivery

1. Complete Setup + Foundational → Foundation ready
2. Add User Story 1 → Test independently → Deliver MVP
3. Add User Story 2 → Test independently → Improve logging
4. Add User Story 3 → Test independently → Add retry loop
5. Each story adds value without breaking previous stories

### Parallel Team Strategy

With multiple developers:

1. Team completes Setup + Foundational together
2. Once Foundational is done:
   - Developer A: User Story 1
   - Developer B: User Story 2
   - Developer C: User Story 3
3. Stories complete and integrate independently

---

## Notes

- [P] tasks = different files, no dependencies
- [Story] label maps task to specific user story for traceability
- Each user story should be independently completable and testable
- Every change must list verification steps (commands or manual steps)
- Stop at any checkpoint to validate story independently
- Avoid: vague tasks, same file conflicts, cross-story dependencies that break independence
