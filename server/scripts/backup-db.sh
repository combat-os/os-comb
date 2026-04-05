#!/bin/sh
set -e

DB_PATH=${1:-"/app/prisma/dev.db"}
BACKUP_DIR=${2:-"/app/backups"}
RETENTION_DAYS=${RETENTION_DAYS:-7}

mkdir -p "$BACKUP_DIR"

STAMP=$(date +"%Y%m%d-%H%M%S")
TARGET="$BACKUP_DIR/dev-$STAMP.db"

cp "$DB_PATH" "$TARGET"
find "$BACKUP_DIR" -type f -name "dev-*.db" -mtime +"$RETENTION_DAYS" -delete

echo "Backup dibuat: $TARGET"
