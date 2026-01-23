# Quickstart: Auto Build Loop

## Prerequisites

- Node.js
- Frontend and backend dependencies installed

## Start Build Loop

```bash
./scripts/build-loop.sh
```

## Configuration

Edit `scripts/config.sh` to control retry limits and build log output.

## Verify

- Build output appears in `logs/build.log`.
- Script stops after success or retry limit.
