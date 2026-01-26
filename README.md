<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

## Screenshots

### Points & Payments

![Points view 1](images/readme/point1.png)
![Points view 2](images/readme/point2.png)
![Points view 3](images/readme/point3.png)

### PPT Flow

![PPT flow 1](images/readme/ppt1.png)
![PPT flow 2](images/readme/ppt2.png)
![PPT flow 3](images/readme/ppt3.png)

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/drive/19MJS8gcdH9lTCnVb-apNqq4am0kE0W8q

## Run Locally

**Prerequisites:**  Node.js


1. Install frontend dependencies:
   `cd front && npm install`
2. Install backend dependencies:
   `cd backend && npm install`
3. Set environment variables:
   - Frontend: `front/.env.local` with `VITE_API_BASE_URL` (defaults to `http://localhost:3001`)
   - Backend: `backend/.env` with `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`,
     `GOOGLE_REDIRECT_URL`, `SESSION_SECRET`, `DATABASE_URL`, `GEMINI_API_KEY`,
     `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `STRIPE_SUCCESS_URL`, `STRIPE_CANCEL_URL`
4. Start the frontend:
   `npm run dev --prefix front`
5. Start the backend:
   `npm run dev --prefix backend`

## One-Click Dev Start

Use the script to install dependencies, free ports, and start both services with logs:

```bash
npm run dev:start
```

Logs are written to `logs/front.log` and `logs/backend.log`. To stop services:

```bash
npm run dev:stop
```

## Google OAuth2 Setup

1. Go to Google Cloud Console → APIs & Services → Credentials.
2. Create an OAuth 2.0 Client ID (Web application).
3. Add Authorized redirect URI:
   - `http://localhost:3001/auth/google/callback`
4. Set `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, and `GOOGLE_REDIRECT_URL` in `backend/.env`.

## Gemini API Key Setup

1. Go to Google AI Studio and create an API key.
2. Set `GEMINI_API_KEY` in `backend/.env`.

## Stripe Setup

1. Create a Stripe account and obtain test keys.
2. Set `STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET` in `backend/.env`.
3. Configure `STRIPE_SUCCESS_URL` and `STRIPE_CANCEL_URL` to point back to your frontend.
