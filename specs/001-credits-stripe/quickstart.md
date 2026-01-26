# Quickstart: Points & Payments

## Prerequisites
- MySQL container running via `npm run mysql:start`
- Backend and frontend running via `npm run dev:start`
- Env vars configured for payment provider (use local test keys)

## Suggested Manual Test Flow
1. Sign in and open the app.
2. Verify the points balance is displayed and starts at the expected value.
3. Attempt to generate a PPT with insufficient points and confirm the rejection
   message.
4. Purchase a points package and confirm the balance increases.
5. Generate a PPT and confirm the balance decreases by the correct amount.
6. Open the points history view and confirm entries exist for the purchase and
   generation.

## Verification Commands
- `npm run dev:logs` to confirm backend/front are running and no error logs appear.
