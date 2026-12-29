#!/usr/bin/env bash
set -euo pipefail
FRONTEND_URL="${FRONTEND_URL:-http://localhost:5173}"
API_URL="${API_URL:-http://localhost:4000/api/health}"
curl --fail --silent --show-error "$FRONTEND_URL" >/dev/null
curl --fail --silent --show-error "$API_URL"
echo
echo "Frontend and API checks passed."
