#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
export npm_config_cache="${npm_config_cache:-$PWD/.npm-cache}"
npm ci --ignore-scripts --no-audit --no-fund
npm run build:themes
npm run build:client
