# Scripts

## dev-start.sh

Installs dependencies, frees ports, and starts frontend + backend with logs in
`logs/`.

## dev-stop.sh

Stops frontend + backend processes started by dev-start and releases ports.

## dev-logs.sh

Tails frontend and backend logs together.

## build-loop.sh

Builds frontend + backend, logs output, and retries on failure up to the limit
configured in `scripts/config.sh`.

## mysql-start.sh

Starts the local MySQL container using the existing image.

## mysql-stop.sh

Stops the local MySQL container.

## Troubleshooting

- If ports are still busy, run `lsof -i :3000` or `lsof -i :3001` to inspect.
- Check logs in `logs/front.log` and `logs/backend.log`.
- Ensure env files exist: `front/.env.local` and `backend/.env`.
- If OAuth2 times out, set proxy vars in `scripts/config.sh` and restart.
