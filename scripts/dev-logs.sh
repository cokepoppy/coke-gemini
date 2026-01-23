#!/usr/bin/env bash
set -e

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
source "$ROOT_DIR/scripts/config.sh"

mkdir -p "$LOG_DIR"

tail -n 200 -f "$BACK_LOG" "$FRONT_LOG"
