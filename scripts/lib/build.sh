#!/usr/bin/env bash

run_front_build() {
  (cd "$ROOT_DIR/front" && npm run build)
}

run_back_build() {
  (cd "$ROOT_DIR/backend" && npm run build)
}
