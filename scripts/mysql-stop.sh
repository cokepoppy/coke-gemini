#!/usr/bin/env bash
set -e

if ! command -v docker >/dev/null 2>&1; then
  echo "Docker is required for MySQL."
  exit 1
fi

if docker ps --format '{{.Names}}' | grep -q '^gemini-mysql$'; then
  docker stop gemini-mysql
else
  echo "MySQL container is not running."
fi
