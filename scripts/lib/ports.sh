#!/usr/bin/env bash

kill_port() {
  local port="$1"
  if command -v lsof >/dev/null 2>&1; then
    local pids
    pids=$(lsof -ti :"$port" || true)
    if [ -n "$pids" ]; then
      echo "Killing process on port $port: $pids"
      kill -9 $pids || true
    fi
  elif command -v fuser >/dev/null 2>&1; then
    echo "Killing process on port $port via fuser"
    fuser -k "${port}/tcp" || true
  else
    echo "No lsof/fuser available to free port $port"
  fi
}
