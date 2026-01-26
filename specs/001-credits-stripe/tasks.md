# Tasks: Points & Payments

**Input**: Design documents from `/specs/001-credits-stripe/`
**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/

**Tests**: Manual verification tasks are included for each user story.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and shared configuration

- [X] T001 Add points-related shared types in `shared/types/index.ts`
- [X] T002 Add points pricing config in `backend/src/config/points.ts`
- [X] T003 Extend env config for payment keys in `backend/src/config/env.ts`
- [X] T004 [P] Add frontend API helpers for points in `front/src/services/api.ts`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [X] T005 Add points schema tables in `backend/src/models/schema.ts`
- [X] T006 [P] Implement balance/ledger queries in `backend/src/models/points.ts`
- [X] T007 [P] Implement purchase queries in `backend/src/models/purchases.ts`
- [X] T008 Implement points service logic in `backend/src/services/points.ts`
- [X] T009 Update database initialization flow in `backend/src/server.ts`

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - Spend points on PPT generation (Priority: P1) 🎯 MVP

**Goal**: Users can generate PPTs only when they have enough points, with balance visibility.

**Independent Test**: Create a PPT with sufficient points and verify balance changes; retry
with insufficient points and confirm rejection.

### Implementation for User Story 1

- [X] T010 [US1] Add balance endpoint in `backend/src/api/points.ts`
- [X] T011 [US1] Enforce points deduction in `backend/src/services/presentations.ts`
- [X] T012 [US1] Map insufficient points to 402 in `backend/src/api/presentations.ts`
- [X] T013 [US1] Surface balance in UI in `front/src/components/HomeView.tsx`
- [X] T014 [US1] Handle insufficient points message in `front/src/components/CanvasView.tsx`
- [ ] T015 [US1] Verify PPT generation deduction using steps in `specs/001-credits-stripe/quickstart.md`

**Checkpoint**: At this point, User Story 1 should be fully functional and testable independently

---

## Phase 4: User Story 2 - Purchase points (Priority: P2)

**Goal**: Users can purchase points and see balance updates after payment succeeds.

**Independent Test**: Complete a purchase and verify the balance increases.

### Implementation for User Story 2

- [X] T016 [US2] Implement checkout session creation in `backend/src/services/payments.ts`
- [X] T017 [US2] Add purchase creation endpoint in `backend/src/api/points.ts`
- [X] T018 [US2] Handle payment webhook in `backend/src/api/points.ts`
- [X] T019 [US2] Add purchase UI in `front/src/components/PointsPurchase.tsx`
- [X] T020 [US2] Wire purchase UI into app layout in `front/src/App.tsx`
- [ ] T021 [US2] Verify purchase flow using steps in `specs/001-credits-stripe/quickstart.md`

**Checkpoint**: At this point, User Stories 1 AND 2 should both work independently

---

## Phase 5: User Story 3 - Review balance and history (Priority: P3)

**Goal**: Users can view their balance and recent transactions.

**Independent Test**: After one purchase and one generation, the history list shows both entries.

### Implementation for User Story 3

- [X] T022 [US3] Add transactions endpoint in `backend/src/api/points.ts`
- [X] T023 [US3] Add history UI in `front/src/components/PointsHistory.tsx`
- [X] T024 [US3] Add navigation entry in `front/src/components/Sidebar.tsx`
- [X] T025 [US3] Add points view container in `front/src/components/PointsView.tsx`
- [ ] T026 [US3] Verify history view using steps in `specs/001-credits-stripe/quickstart.md`

**Checkpoint**: All user stories should now be independently functional

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories

- [X] T027 [P] Update README for payment env vars in `README.md`
- [X] T028 [P] Add payments/points notes in `docs/points.md`
- [ ] T029 Run quickstart validation in `specs/001-credits-stripe/quickstart.md`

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
- **User Story 2 (P2)**: Can start after Foundational (Phase 2) - Builds on balance foundation
- **User Story 3 (P3)**: Can start after Foundational (Phase 2) - Reads shared ledger data

### Within Each User Story

- Models before services
- Services before endpoints
- Core implementation before UI wiring
- Story complete before moving to next priority

### Parallel Opportunities

- T004, T006, T007 can run in parallel (different files)
- After Foundational, US1/US2/US3 can run in parallel if resourced
- UI tasks within a story can run in parallel if no shared files overlap

---

## Parallel Example: User Story 2

```bash
Task: "Implement checkout session creation in backend/src/services/payments.ts"
Task: "Add purchase UI in front/src/components/PointsPurchase.tsx"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational (CRITICAL - blocks all stories)
3. Complete Phase 3: User Story 1
4. **STOP and VALIDATE**: Test User Story 1 independently

### Incremental Delivery

1. Complete Setup + Foundational → Foundation ready
2. Add User Story 1 → Test independently → Deploy/Demo
3. Add User Story 2 → Test independently → Deploy/Demo
4. Add User Story 3 → Test independently → Deploy/Demo

---

## Notes

- [P] tasks = different files, no dependencies
- [Story] label maps task to specific user story for traceability
- Each user story should be independently completable and testable
- Every change must list verification steps (commands or manual steps)
- Avoid: vague tasks, same file conflicts, cross-story dependencies that break independence
