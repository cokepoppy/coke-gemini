---

description: "Task list for multi-user backend access"
---

# Tasks: Multi-User Backend Access

**Input**: Design documents from `/specs/001-backend-oauth2-api/`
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

- [x] T001 Move current frontend into `front/` and update entry paths in `front/index.html`, `front/index.tsx`, `front/vite.config.ts`, `front/tsconfig.json`
- [x] T002 Create backend workspace with `backend/package.json`, `backend/tsconfig.json`, `backend/src/server.ts`
- [x] T003 [P] Add shared types folder at `shared/types/` and migrate any common types
- [x] T004 Update root scripts and README to reflect `front/` + `backend/` startup

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [x] T005 Setup MySQL schema and migrations for User, Session, Conversation, Message, Presentation in `backend/src/models/`
- [x] T006 [P] Implement OAuth2 client config + session middleware in `backend/src/services/auth.ts`
- [x] T007 [P] Create REST routing skeleton in `backend/src/api/` for auth, conversations, presentations
- [x] T008 Create shared error handler and request logging in `backend/src/middleware/`
- [x] T009 Configure env loading and validation in `backend/src/config/`

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - Google Sign-In (Priority: P1) 🎯 MVP

**Goal**: Users can sign in with Google and hold a server session.

**Independent Test**: Sign in with Google, see user profile, sign out and return to login.

### Verification for User Story 1

- [ ] T010 [US1] Manual: complete Google sign-in, confirm session cookie set, navigate to home view
- [ ] T011 [US1] Manual: sign out and confirm session cleared and login screen shown

### Implementation for User Story 1

- [x] T012 [US1] Implement `/auth/google/start` and `/auth/google/callback` in `backend/src/api/auth.ts`
- [x] T013 [US1] Implement `/auth/logout` and `/me` in `backend/src/api/auth.ts`
- [x] T014 [US1] Create User and Session persistence in `backend/src/services/user-session.ts`
- [x] T015 [US1] Wire frontend login to backend OAuth start endpoint in `front/src/components/LoginView.tsx`
- [x] T016 [US1] Add user profile rendering using `/me` in `front/src/components/HomeView.tsx`

**Checkpoint**: User Story 1 is functional and testable independently

---

## Phase 4: User Story 2 - Server-Backed Features (Priority: P2)

**Goal**: Chat and presentation flows use server endpoints for data and results.

**Independent Test**: Send a prompt, generate a presentation, and view responses without errors.

### Verification for User Story 2

- [ ] T017 [US2] Manual: send a chat prompt and confirm response appears
- [ ] T018 [US2] Manual: generate a presentation and confirm it renders in canvas
- [ ] T019 [US2] Manual: upload a presentation file and confirm it opens

### Implementation for User Story 2

- [x] T020 [P] [US2] Implement conversation and message endpoints in `backend/src/api/conversations.ts`
- [x] T021 [P] [US2] Implement presentation endpoints in `backend/src/api/presentations.ts`
- [x] T022 [US2] Add server-side generation service integration in `backend/src/services/generation.ts`
- [x] T023 [US2] Update chat flow to call backend in `front/src/components/HomeView.tsx`
- [x] T024 [US2] Update canvas generation to call backend in `front/src/components/CanvasView.tsx`
- [x] T025 [US2] Update upload flow to post to backend in `front/src/components/HomeView.tsx`

**Checkpoint**: User Story 2 is functional and testable independently

---

## Phase 5: User Story 3 - Per-User History (Priority: P3)

**Goal**: Histories are stored per user and isolated.

**Independent Test**: Two accounts see their own history only.

### Verification for User Story 3

- [ ] T026 [US3] Manual: sign in with two users and confirm histories differ
- [ ] T027 [US3] Manual: delete a history item and confirm it is removed for that user only

### Implementation for User Story 3

- [x] T028 [US3] Persist conversation history with user scoping in `backend/src/services/conversations.ts`
- [x] T029 [US3] Persist presentation history with user scoping in `backend/src/services/presentations.ts`
- [x] T030 [US3] Replace localStorage history usage with API calls in `front/src/components/Sidebar.tsx`

**Checkpoint**: All user stories are independently functional

---

## Phase N: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories

- [x] T031 [P] Update `docs/` for new architecture and OAuth flow
- [ ] T032 Add loading/error UX for auth and generation in `front/src/components/`
- [ ] T033 Add minimal smoke tests for auth/session in `backend/tests/`
- [ ] T034 Run quickstart validation steps in `specs/001-backend-oauth2-api/quickstart.md`
