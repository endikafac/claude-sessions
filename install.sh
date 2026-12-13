#!/bin/sh
# Claude Sessions installer for macOS and Linux. Needs Node.js 18+.
set -e
if ! command -v node >/dev/null 2>&1; then echo "Node.js 18+ is required: https://nodejs.org" >&2; exit 1; fi
exec node "$(dirname "$0")/app/install.mjs" "$@"
