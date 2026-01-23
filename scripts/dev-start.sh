#!/usr/bin/env bash
set -e

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
source "$ROOT_DIR/scripts/config.sh"
source "$ROOT_DIR/scripts/lib/ports.sh"
source "$ROOT_DIR/scripts/lib/env.sh"

mkdir -p "$LOG_DIR"
: > "$FRONT_LOG"
: > "$BACK_LOG"

require_env_file "$BACK_ENV_FILE"
require_env_file "$FRONT_ENV_FILE"
require_keys "$BACK_ENV_FILE" "${REQUIRED_BACKEND_ENV[@]}"
require_keys "$FRONT_ENV_FILE" "${REQUIRED_FRONT_ENV[@]}"

if [ "${MYSQL_AUTO_START}" = "1" ]; then
  "$ROOT_DIR/scripts/mysql-start.sh"
fi

kill_port "$FRONT_PORT"
kill_port "$BACK_PORT"

(
  cd "$ROOT_DIR/front"
  npm install
)

(
  cd "$ROOT_DIR/backend"
  npm install
)

echo "Starting backend..."
(
  cd "$ROOT_DIR/backend"
  export http_proxy="$HTTP_PROXY"
  export https_proxy="$HTTPS_PROXY"
  export HTTP_PROXY="$HTTP_PROXY"
  export HTTPS_PROXY="$HTTPS_PROXY"
  export NO_PROXY="$NO_PROXY"
  export no_proxy="$NO_PROXY"
  npm run dev
) >> "$BACK_LOG" 2>&1 &
BACK_PID=$!

echo "Starting frontend..."
(
  cd "$ROOT_DIR/front"
  export "${WSL_POLLING_ENV[0]}"
  export "${WSL_POLLING_ENV[1]}"
  npm run dev
) >> "$FRONT_LOG" 2>&1 &
FRONT_PID=$!

cat <<PIDS > "$PIDS_FILE"
BACK_PID=$BACK_PID
FRONT_PID=$FRONT_PID
PIDS

echo "Backend PID: $BACK_PID"
echo "Frontend PID: $FRONT_PID"
echo "Logs: $BACK_LOG, $FRONT_LOG"
