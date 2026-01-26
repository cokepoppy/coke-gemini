# Feature Specification: Points & Payments

**Feature Branch**: `001-credits-stripe`  
**Created**: 2026-01-23  
**Status**: Draft  
**Input**: User description: "添加点数功能， 用户生成 PPT 会扣点数， 添加strip 付费， 付费可以购买点数"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Spend points on PPT generation (Priority: P1)

As a signed-in user, I can see my current points balance and generate a PPT that
consumes points, so I understand the cost and can proceed only if I have enough.

**Why this priority**: Core revenue protection and feature access control depend on
points deduction.

**Independent Test**: Can be fully tested by creating a PPT request with sufficient
points and verifying the balance decreases and the PPT is generated.

**Acceptance Scenarios**:

1. **Given** a user with sufficient points, **When** they request PPT generation,
   **Then** the request succeeds and points are deducted once.
2. **Given** a user with insufficient points, **When** they request PPT generation,
   **Then** the request is blocked with a clear message and no points change.

---

### User Story 2 - Purchase points (Priority: P2)

As a signed-in user, I can purchase points using the payment provider, so I can
add balance when I run out.

**Why this priority**: Enables monetization and continuity of service usage.

**Independent Test**: Can be fully tested by completing a purchase and verifying the
balance increases by the purchased amount.

**Acceptance Scenarios**:

1. **Given** a user selects a points package, **When** payment succeeds, **Then**
   the user balance increases and a receipt is recorded.
2. **Given** a payment attempt fails or is cancelled, **When** the flow ends,
   **Then** no points are added and the user sees a failure message.

---

### User Story 3 - Review balance and history (Priority: P3)

As a signed-in user, I can view my points balance and recent transactions, so I
can understand usage and purchases.

**Why this priority**: Builds trust and reduces support requests about charges.

**Independent Test**: Can be fully tested by performing one purchase and one
generation, then viewing the history list.

**Acceptance Scenarios**:

1. **Given** a user has prior activity, **When** they open the points page,
   **Then** the balance and recent deductions/purchases are listed.

---

### Edge Cases

- What happens when two PPT generation requests arrive at the same time for the
  same user with low balance?
- How does the system handle a payment that is authorized but later reversed?
- What happens when a user retries a purchase after a network failure?

## Requirements *(mandatory)*

## Assumptions

- Points are sold in predefined packages with fixed prices.
- A user must be signed in to purchase points or generate a PPT.
- Points are consumed only after the generation request is accepted.

## Dependencies

- A payment provider is available to process purchases and report success or failure.

### Functional Requirements

- **FR-001**: System MUST maintain a points balance per user.
- **FR-002**: System MUST deduct points when a PPT generation request is accepted.
- **FR-003**: System MUST reject PPT generation when balance is insufficient and
  provide a clear user-facing message.
- **FR-004**: System MUST allow users to purchase points via the configured
  payment provider.
- **FR-005**: System MUST record each points change with a timestamp and reason.
- **FR-006**: System MUST prevent double-deduction for a single generation request.
- **FR-007**: Users MUST be able to view current balance and recent transactions.
- **FR-008**: System MUST show payment failures and ensure no points are added on
  failed or cancelled payments.

### Key Entities *(include if feature involves data)*

- **PointsBalance**: Per-user points total and last update time.
- **PointsTransaction**: Ledger entry for purchase or usage with amount and reason.
- **PointsPurchase**: Purchase record with status and purchased amount.
- **PptGenerationRequest**: User request that consumes points.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 95% of users with sufficient points complete PPT generation on the
  first attempt without support intervention.
- **SC-002**: 100% of successful purchases increase the balance by the exact
  purchased amount within 1 minute.
- **SC-003**: 0 occurrences of negative balances from single-request deduction.
- **SC-004**: 90% of users can find their balance and last 10 transactions within
  30 seconds of navigation.

## Validation Steps *(mandatory)*

- Create a user with a known balance, request a PPT generation, and verify the
  balance decreases by the expected amount and a transaction is recorded.
- Attempt a PPT generation with insufficient points and verify the request is
  rejected with a clear message and no balance change.
- Complete a points purchase and verify the balance increases and a purchase
  record appears in history.
- Trigger a failed payment and confirm no points are added and the user sees a
  failure message.
