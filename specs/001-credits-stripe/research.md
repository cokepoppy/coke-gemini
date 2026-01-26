# Phase 0 Research: Points & Payments

## Decision 1: Payment flow and confirmation
- **Decision**: Use Stripe Checkout for purchases with a backend webhook to confirm
  payment success before crediting points.
- **Rationale**: Checkout minimizes frontend payment handling and webhooks provide
  reliable, server-side confirmation.
- **Alternatives considered**: Payment Intents with custom UI (more complex PCI
  scope), manual crediting after client redirect (less reliable).

## Decision 2: Points deduction consistency
- **Decision**: Deduct points inside a single database transaction with a
  balance check and ledger insert, keyed by a unique generation request id to
  prevent double-deduction.
- **Rationale**: Transactions ensure balance integrity; idempotency prevents
  duplicates on retries.
- **Alternatives considered**: Deduct after generation completes (risk of free
  generations on failure), in-memory locks (not durable across restarts).

## Decision 3: Ledger model for audits
- **Decision**: Maintain a points ledger table for all balance changes, and a
  summary balance table for fast reads.
- **Rationale**: Ledger enables audit and support; summary table keeps UI fast.
- **Alternatives considered**: Balance-only storage (no audit trail), ledger-only
  with on-demand aggregation (slower for UI).

## Decision 4: Purchase packages
- **Decision**: Sell fixed point bundles (e.g., small/medium/large) with known
  prices to simplify UI and accounting.
- **Rationale**: Fixed packages reduce edge cases and align with typical SaaS
  credit models.
- **Alternatives considered**: Custom amount entry (higher payment validation
  complexity).
