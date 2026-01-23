# Quickstart: Multi-User Backend Access

## Prerequisites

- Node.js
- Docker (for MySQL)

## Environment

Create `.env` files for backend and frontend with these values:

- `GOOGLE_CLIENT_ID`
- `GOOGLE_CLIENT_SECRET`
- `GOOGLE_REDIRECT_URL`
- `SESSION_SECRET`
- `DATABASE_URL`
- `GEMINI_API_KEY`
- `FRONTEND_ORIGIN` (optional, defaults to `http://localhost:3000`)
- `VITE_API_BASE_URL` (frontend, defaults to `http://localhost:3001`)

## Start MySQL (Docker)

```bash
docker run --name gemini-mysql \
  -e MYSQL_ROOT_PASSWORD=devroot \
  -e MYSQL_DATABASE=gemini \
  -p 3306:3306 \
  -d mysql:8.4
```

## Start Backend

```bash
cd backend
npm install
npm run dev
```

## Start Frontend

```bash
cd front
npm install
npm run dev
```

## Verify

- Visit the frontend URL and sign in with Google.
- Send a chat prompt and confirm a response.
- Generate or upload a presentation and confirm it loads in the canvas view.
