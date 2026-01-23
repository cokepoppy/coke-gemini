#!/usr/bin/env bash

require_env_file() {
  local env_file="$1"
  if [ ! -f "$env_file" ]; then
    echo "Missing env file: $env_file"
    return 1
  fi
}

require_keys() {
  local env_file="$1"
  shift
  local missing=0
  for key in "$@"; do
    local value
    value=$(grep -E "^${key}=" "$env_file" | tail -n 1 | cut -d'=' -f2-)
    if [ -z "$value" ]; then
      echo "Missing env key in $env_file: $key"
      missing=1
    fi
  done
  return $missing
}
