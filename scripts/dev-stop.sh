#!/usr/bin/env bash
set -e

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
source "$ROOT_DIR/scripts/config.sh"
source "$ROOT_DIR/scripts/lib/ports.sh"

if [ -f "$PIDS_FILE" ]; then
  source "$PIDS_FILE"
  if [ -n "${BACK_PID:-}" ]; then
    kill "$BACK_PID" 2>/dev/null || true
  fi
  if [ -n "${FRONT_PID:-}" ]; then
    kill "$FRONT_PID" 2>/dev/null || true
  fi
  rm -f "$PIDS_FILE"
fi

kill_port "$FRONT_PORT"
kill_port "$BACK_PORT"

echo "Services stopped."
