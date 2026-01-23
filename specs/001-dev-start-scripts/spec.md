# Feature Specification: One-Click Dev Setup

**Feature Branch**: `001-dev-start-scripts`  
**Created**: 2026-01-22  
**Status**: Draft  
**Input**: User description: "帮我所有安装依赖、 添加服务端和客户端一键启动脚本（启动前先杀掉相关端口进程，支持WSL的热加载） 、 服务端和客户端的日志放到logs目录下，用于反馈闭环 mysql 的docker 镜像我在本地已经有了，你帮我配置下 告诉我google oauth2的配置方法 和GEMINI_API_KEY的的配置方法"

## User Scenarios & Testing *(mandatory)*

<!--
  IMPORTANT: User stories should be PRIORITIZED as user journeys ordered by importance.
  Each user story/journey must be INDEPENDENTLY TESTABLE - meaning if you implement just ONE of them,
  you should still have a viable MVP (Minimum Viable Product) that delivers value.
  
  Assign priorities (P1, P2, P3, etc.) to each story, where P1 is the most critical.
  Think of each story as a standalone slice of functionality that can be:
  - Developed independently
  - Tested independently
  - Deployed independently
  - Demonstrated to users independently
-->

### User Story 1 - One-click dev start (Priority: P1)

As a developer, I can install dependencies and start both frontend and backend
with one command so I can begin development quickly.

**Why this priority**: It removes setup friction and makes onboarding reliable.

**Independent Test**: Run the one-click script and confirm both services start
with logs written to the logs directory.

**Acceptance Scenarios**:

1. **Given** no dependencies are installed, **When** I run the setup script,
   **Then** both services install dependencies and start successfully.
2. **Given** ports are already in use, **When** I run the script, **Then** the
   script frees the ports and starts services cleanly.

---

### User Story 2 - Unified logs for feedback (Priority: P2)

As a developer, I can find frontend and backend logs in a single logs directory
so I can troubleshoot and share feedback quickly.

**Why this priority**: Clear logs reduce time to diagnose issues.

**Independent Test**: Start services and verify log files are created and updated
in the logs directory.

**Acceptance Scenarios**:

1. **Given** services are running, **When** I inspect logs, **Then** I can see
   recent frontend and backend output in the logs directory.

---

### User Story 3 - Clear configuration guidance (Priority: P3)

As a developer, I can follow documented steps to configure Google OAuth2 and
the AI API key so I can authenticate and use the app.

**Why this priority**: Configuration clarity prevents blocked setups.

**Independent Test**: Follow documentation and confirm the app can sign in and
generate responses.

**Acceptance Scenarios**:

1. **Given** I follow the configuration guide, **When** I run the app, **Then**
   Google sign-in and AI responses work without additional steps.

---

[Add more user stories as needed, each with an assigned priority]

### Edge Cases

- Ports are already in use and cannot be freed.
- Missing environment variables for OAuth2 or API key.
- Logs directory is missing or unwritable.

## Requirements *(mandatory)*

<!--
  ACTION REQUIRED: The content in this section represents placeholders.
  Fill them out with the right functional requirements.
-->

### Functional Requirements

- **FR-001**: The system MUST provide a single command that installs dependencies
  and starts both frontend and backend services.
- **FR-002**: The startup command MUST terminate conflicting processes on the
  configured ports before launch.
- **FR-003**: The startup command MUST support hot reloading on WSL.
- **FR-004**: The system MUST write frontend and backend logs to a `logs/`
  directory with clear file names.
- **FR-005**: The system MUST provide MySQL container configuration using an
  existing local image.
- **FR-006**: The documentation MUST describe Google OAuth2 configuration.
- **FR-007**: The documentation MUST describe AI API key configuration.

### Key Entities *(include if feature involves data)*

- **Run Script**: The one-click command that installs and starts services.
- **Logs**: Frontend and backend output stored in `logs/`.
- **Environment Config**: Variables needed for OAuth2, API keys, and MySQL.

## Assumptions

- Developers run the command from the repo root.
- Ports are known in advance and can be configured in a script or env file.
- MySQL image is already present locally and does not require pull.

## Dependencies

- Google OAuth2 console access for client credentials.
- AI provider access for API key retrieval.
- Docker installed locally for MySQL.

## Success Criteria *(mandatory)*

<!--
  ACTION REQUIRED: Define measurable success criteria.
  These must be technology-agnostic and measurable.
-->

### Measurable Outcomes

- **SC-001**: A developer can complete install + start in under 5 minutes.
- **SC-002**: Startup succeeds in 95% of runs without manual intervention.
- **SC-003**: Logs are available for both services within 30 seconds of start.
- **SC-004**: OAuth2 sign-in works end-to-end for configured accounts.

## Validation Steps *(mandatory)*

<!--
  ACTION REQUIRED: List exact commands and/or manual steps to verify the change.
  If tests are not feasible, include reproducible manual verification steps.
-->

- Run the one-click script and confirm both services start and logs are created.
- Verify ports are free after the script runs and services respond.
- Follow OAuth2 and API key setup docs and complete a login + chat request.
