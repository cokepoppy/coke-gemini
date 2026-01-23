#!/usr/bin/env bash

append_build_log() {
  local message="$1"
  echo "$(date '+%Y-%m-%d %H:%M:%S') $message" >> "$BUILD_LOG"
}
