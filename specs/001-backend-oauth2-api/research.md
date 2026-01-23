# Phase 0 Research: Multi-User Backend Access

## Decision 1: OAuth2 login flow

- Decision: Use Google OAuth2 Authorization Code with PKCE and server-side
  token exchange.
- Rationale: Keeps tokens off the client, aligns with multi-user sessions, and
  supports secure cookie-based sessions.
- Alternatives considered: Implicit flow (deprecated); client-only OAuth2 with
  tokens in local storage (higher risk, weaker session control).

## Decision 2: Session management

- Decision: Use server-managed sessions with an HTTP-only cookie.
- Rationale: Simpler for a web app, allows centralized logout and server-side
  data scoping.
- Alternatives considered: JWT stored in browser storage (harder to revoke,
  higher XSS risk).

## Decision 3: API design

- Decision: REST-style endpoints with explicit resources for user session,
  conversations, and presentations.
- Rationale: Aligns with current frontend flows and is easy to reason about for
  incremental migration.
- Alternatives considered: GraphQL (adds schema and tooling overhead).

## Decision 4: Data storage strategy

- Decision: Store per-user conversations and presentations in MySQL with
  user-scoped foreign keys.
- Rationale: Supports history, deletion, and isolation with relational
  constraints.
- Alternatives considered: File-only or in-memory storage (no persistence);
  document store (overkill for current needs).

## Decision 5: File upload handling

- Decision: Store uploaded presentation content as text with size limits and
  track metadata in MySQL.
- Rationale: Keeps data centralized for history and access control.
- Alternatives considered: Object storage (extra infrastructure) or storing
  only local references (not portable).
