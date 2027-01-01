#!/usr/bin/env bash
set -euo pipefail

# Back up all 4 DriveElite microservice schemas from the running MySQL container.
# Usage: ./scripts/backup-mysql.sh [backup-dir]

BACKUP_DIR="${1:-./backups}"
TIMESTAMP="$(date +%Y%m%d_%H%M%S)"
CONTAINER_NAME="${MYSQL_CONTAINER:-carrental-mysql}"

if [ -f .env ]; then
  set -a
  # shellcheck disable=SC1091
  source .env
  set +a
fi

: "${MYSQL_ROOT_PASSWORD:?MYSQL_ROOT_PASSWORD must be set in .env or environment}"

mkdir -p "$BACKUP_DIR"

for DB in auth_db fleet_db booking_db payment_db; do
  OUT_FILE="${BACKUP_DIR}/${DB}_${TIMESTAMP}.sql.gz"
  echo "Backing up ${DB} -> ${OUT_FILE}..."
  docker exec -e MYSQL_PWD="$MYSQL_ROOT_PASSWORD" "$CONTAINER_NAME" \
    mysqldump -u root --single-transaction --routines --triggers --no-tablespaces "$DB" | gzip > "$OUT_FILE"
done

echo "All database backups completed in ${BACKUP_DIR}."
