#!/usr/bin/env bash
set -euo pipefail
: "${PGHOST:?Set PGHOST}" "${PGUSER:?Set PGUSER}" "${PGDATABASE:?Set PGDATABASE}"
OUT_DIR="${BACKUP_DIR:-./backups}"
mkdir -p "$OUT_DIR"
STAMP="$(date -u +%Y%m%dT%H%M%SZ)"
OUT_FILE="${OUT_DIR}/${PGDATABASE}-${STAMP}.sql.gz"
pg_dump --no-owner --no-acl | gzip -9 > "$OUT_FILE"
echo "Backup created: $OUT_FILE"
