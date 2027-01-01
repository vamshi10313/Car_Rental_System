#!/usr/bin/env bash
set -euo pipefail

# Restore a single DriveElite microservice schema from a .sql.gz backup file.
# Usage: ./scripts/restore-mysql.sh <db_name> <backup_file.sql.gz>

if [ "$#" -ne 2 ]; then
  echo "Usage: $0 <auth_db|fleet_db|booking_db|payment_db> <backup_file.sql.gz>"
  exit 1
fi

DB="$1"
BACKUP_FILE="$2"
CONTAINER_NAME="${MYSQL_CONTAINER:-carrental-mysql}"

case "$DB" in
  auth_db|fleet_db|booking_db|payment_db) ;;
  *)
    echo "Invalid database name '$DB'. Allowed: auth_db, fleet_db, booking_db, payment_db."
    exit 1
    ;;
esac

if [ ! -f "$BACKUP_FILE" ]; then
  echo "Backup file not found: $BACKUP_FILE"
  exit 1
fi

if [ -f .env ]; then
  set -a
  # shellcheck disable=SC1091
  source .env
  set +a
fi

: "${MYSQL_ROOT_PASSWORD:?MYSQL_ROOT_PASSWORD must be set in .env or environment}"

echo "Restoring $BACKUP_FILE into $DB inside $CONTAINER_NAME..."
gunzip -c "$BACKUP_FILE" | docker exec -i -e MYSQL_PWD="$MYSQL_ROOT_PASSWORD" "$CONTAINER_NAME" mysql -u root "$DB"
echo "Restore of $DB completed."
