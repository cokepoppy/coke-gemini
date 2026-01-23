# Quickstart: One-Click Dev Setup

## Prerequisites

- Node.js
- Docker
- Google OAuth2 credentials
- Gemini API key

## Environment Files

Frontend (`front/.env.local`):

- `VITE_API_BASE_URL=http://localhost:3001`

Backend (`backend/.env`):

- `GOOGLE_CLIENT_ID=...`
- `GOOGLE_CLIENT_SECRET=...`
- `GOOGLE_REDIRECT_URL=http://localhost:3001/auth/google/callback`
- `SESSION_SECRET=...`
- `DATABASE_URL=mysql://root:devroot@localhost:3306/gemini`
- `GEMINI_API_KEY=...`
- `FRONTEND_ORIGIN=http://localhost:3000`

## MySQL (Docker)

```bash
docker run --name gemini-mysql \
  -e MYSQL_ROOT_PASSWORD=devroot \
  -e MYSQL_DATABASE=gemini \
  -p 3306:3306 \
  -d mysql:8.4
```

Or use the helper script:

```bash
./scripts/mysql-start.sh
```

## OAuth2 Configuration (Google)

1. Go to Google Cloud Console → APIs & Services → Credentials.
2. Create an OAuth 2.0 Client ID (Web application).
3. Add Authorized redirect URI:
   - `http://localhost:3001/auth/google/callback`
4. Set `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` in `backend/.env`.
5. Set `GOOGLE_REDIRECT_URL` to the same callback URL.

## Gemini API Key Configuration

1. Go to Google AI Studio and create an API key.
2. Set `GEMINI_API_KEY` in `backend/.env`.

## Start (One-Click)

```bash
./scripts/dev-start.sh
```

## Verify

- Frontend and backend are running.
- Logs exist at `logs/front.log` and `logs/backend.log`.
- Google sign-in works and chat responses return.

## Logs

```bash
./scripts/dev-logs.sh
```
