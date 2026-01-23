#!/usr/bin/env bash
set -e

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
source "$ROOT_DIR/scripts/config.sh"

if ! command -v docker >/dev/null 2>&1; then
  echo "Docker is required for MySQL."
  exit 1
fi

if docker ps -a --format '{{.Names}}' | grep -q '^gemini-mysql$'; then
  if docker ps --format '{{.Names}}' | grep -q '^gemini-mysql$'; then
    echo "MySQL container already running."
  else
    docker start gemini-mysql
  fi
else
  docker run --name gemini-mysql \
    -e MYSQL_ROOT_PASSWORD=devroot \
    -e MYSQL_DATABASE=gemini \
    -p ${MYSQL_PORT}:3306 \
    -d ${MYSQL_IMAGE}
fi

echo "Waiting for MySQL on port ${MYSQL_PORT}..."
for i in $(seq 1 30); do
  if (echo > /dev/tcp/127.0.0.1/${MYSQL_PORT}) >/dev/null 2>&1; then
    echo "MySQL is ready."
    exit 0
  fi
  sleep 1
done

echo "MySQL did not become ready on port ${MYSQL_PORT}."
exit 1
