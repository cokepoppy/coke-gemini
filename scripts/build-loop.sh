#!/usr/bin/env bash
set -e

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
source "$ROOT_DIR/scripts/config.sh"
source "$ROOT_DIR/scripts/lib/build.sh"
source "$ROOT_DIR/scripts/lib/logs.sh"

mkdir -p "$LOG_DIR"
: > "$BUILD_LOG"

attempt=0
while true; do
  attempt=$((attempt + 1))
  append_build_log "Build attempt ${attempt}"

  if run_front_build >> "$BUILD_LOG" 2>&1 && run_back_build >> "$BUILD_LOG" 2>&1; then
    append_build_log "Build succeeded"
    "$ROOT_DIR/scripts/dev-start.sh" >> "$BUILD_LOG" 2>&1
    exit 0
  fi

  append_build_log "Build failed"

  if [ "$attempt" -ge "$BUILD_RETRY_LIMIT" ]; then
    append_build_log "Retry limit reached (${BUILD_RETRY_LIMIT})"
    exit 1
  fi

  append_build_log "Retrying in ${BUILD_RETRY_DELAY}s"
  sleep "$BUILD_RETRY_DELAY"
done
