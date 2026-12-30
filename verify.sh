#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
if [ -z "${LOCAL_TEST_CHROMIUM:-}" ]; then
  npx playwright install chromium
fi
node serve.mjs & server=$!
trap 'kill "$server" 2>/dev/null || true' EXIT
for n in $(seq 1 50); do
  curl -fsS http://127.0.0.1:39774/apps/rxdbInventory/index.html >/dev/null 2>&1 && break
  sleep .1
done
node check.mjs
node persist.mjs
