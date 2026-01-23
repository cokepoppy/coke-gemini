---

description: "Task list for one-click dev setup"
---

# Tasks: One-Click Dev Setup

**Input**: Design documents from `/specs/001-dev-start-scripts/`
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

- [x] T001 Create `logs/` directory with `logs/.gitkeep` and ignore patterns in `.gitignore`
- [x] T002 Create `scripts/` folder and add `scripts/README.md` describing available commands
- [x] T003 [P] Add root `package.json` scripts to call `scripts/dev-start.sh` and `scripts/dev-stop.sh`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [x] T004 Create `scripts/config.sh` with ports, env file paths, and log paths
- [x] T005 [P] Create `scripts/lib/ports.sh` with port check/kill helpers
- [x] T006 [P] Create `scripts/lib/env.sh` to validate required env keys
- [x] T007 Create `scripts/mysql-start.sh` and `scripts/mysql-stop.sh` for local MySQL container

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - One-click dev start (Priority: P1) 🎯 MVP

**Goal**: Developers can install dependencies and start both services with one command.

**Independent Test**: Run one command to install and start both services while ports are cleared.

### Verification for User Story 1

- [ ] T008 [US1] Manual: run `./scripts/dev-start.sh` and confirm frontend + backend are running
- [ ] T009 [US1] Manual: start a conflicting process on configured ports and confirm the script frees ports

### Implementation for User Story 1

- [x] T010 [US1] Implement `scripts/dev-start.sh` to install deps, kill ports, and start services
- [x] T011 [US1] Implement `scripts/dev-stop.sh` to stop services and release ports
- [x] T012 [US1] Add WSL hot reload flags in `scripts/dev-start.sh` (e.g., polling env vars)

**Checkpoint**: User Story 1 is functional and testable independently

---

## Phase 4: User Story 2 - Unified logs for feedback (Priority: P2)

**Goal**: Frontend and backend logs are stored in `logs/` for easy sharing.

**Independent Test**: Start services and verify logs are written and updated.

### Verification for User Story 2

- [ ] T013 [US2] Manual: confirm `logs/front.log` and `logs/backend.log` are populated after start

### Implementation for User Story 2

- [x] T014 [US2] Add log piping in `scripts/dev-start.sh` to write `logs/front.log` and `logs/backend.log`
- [x] T015 [US2] Add `scripts/dev-logs.sh` to tail combined logs for troubleshooting

**Checkpoint**: User Story 2 is functional and testable independently

---

## Phase 5: User Story 3 - Clear configuration guidance (Priority: P3)

**Goal**: Developers can configure OAuth2 and API keys using clear docs.

**Independent Test**: Follow docs and confirm Google sign-in and AI responses.

### Verification for User Story 3

- [x] T016 [US3] Manual: follow docs to configure OAuth2 + API key and complete a login + chat

### Implementation for User Story 3

- [x] T017 [US3] Update `README.md` with one-click start and env setup steps
- [x] T018 [US3] Update `docs/spec-kit-plan.md` with new scripts, logs, and OAuth2 guidance
- [x] T019 [US3] Update `specs/001-dev-start-scripts/quickstart.md` if required env or commands change

**Checkpoint**: All user stories are independently functional

---

## Phase N: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories

- [x] T020 [P] Add basic usage troubleshooting to `scripts/README.md`
- [ ] T021 Run quickstart validation steps in `specs/001-dev-start-scripts/quickstart.md`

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
- **User Story 2 (P2)**: Can start after Foundational (Phase 2) - Depends on script entrypoint from US1
- **User Story 3 (P3)**: Can start after Foundational (Phase 2) - No dependencies on other stories

### Within Each User Story

- Verification tasks must be run after implementation tasks
- Script helpers before script entrypoints
- Docs after scripts are finalized

### Parallel Opportunities

- T003 can run in parallel with T001/T002
- T005 and T006 can run in parallel
- User Story 2 and User Story 3 tasks can run in parallel after User Story 1 base scripts exist

---

## Parallel Example: User Story 1

```bash
# Launch in parallel (separate files)
Task: "Create scripts/lib/ports.sh"
Task: "Create scripts/lib/env.sh"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational (CRITICAL - blocks all stories)
3. Complete Phase 3: User Story 1
4. **STOP and VALIDATE**: Run verification tasks for User Story 1
5. Deliver one-click startup

### Incremental Delivery

1. Complete Setup + Foundational → Foundation ready
2. Add User Story 1 → Test independently → Deliver MVP
3. Add User Story 2 → Test independently → Improve logging
4. Add User Story 3 → Test independently → Documentation clarity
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
