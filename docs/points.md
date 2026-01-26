# Points & Payments

## Overview
- Users earn or purchase points and spend them when generating PPTs.
- Each generation consumes a fixed number of points configured in the backend.
- Every balance change is recorded in a ledger for auditability.

## Configuration

### Backend
Set the following in `backend/.env`:
- `STRIPE_SECRET_KEY`
- `STRIPE_WEBHOOK_SECRET`
- `STRIPE_SUCCESS_URL`
- `STRIPE_CANCEL_URL`

Points packages and cost per generation live in `backend/src/config/points.ts`.

### Frontend
Points purchase options mirror the backend packages and are rendered in
`front/src/components/PointsView.tsx`.

## Operations
- Balance is fetched from `/points/balance`.
- Purchase flow uses `/points/purchase` and redirects to Stripe Checkout.
- Stripe webhook `/points/webhook` credits points after payment success.
- Transactions appear in `/points/transactions`.
