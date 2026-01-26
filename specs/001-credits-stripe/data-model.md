# Data Model: Points & Payments

## PointsBalance
- **Fields**: id, userId, balance, updatedAt
- **Notes**: One row per user; balance is non-negative.

## PointsTransaction
- **Fields**: id, userId, delta, reason, referenceType, referenceId, createdAt
- **Notes**: Immutable ledger entry; delta can be positive (purchase) or negative
  (usage).

## PointsPurchase
- **Fields**: id, userId, provider, providerSessionId, amountMoney, currency,
  pointsAmount, status, createdAt, updatedAt
- **Notes**: Status transitions: created -> paid OR failed OR canceled -> refunded.

## PptGenerationRequest
- **Fields**: id, userId, promptSummary, templateId, status, createdAt
- **Notes**: Used for idempotency during points deduction.

## Relationships
- PointsBalance 1:1 User
- PointsTransaction many:1 User
- PointsPurchase many:1 User
- PointsTransaction may reference PointsPurchase or PptGenerationRequest
