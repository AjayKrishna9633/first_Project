#!/bin/sh
# Back up the Mongo database to ./backups and keep the last 14 days.
# Run from the project folder on the server, e.g. daily at 03:00 via crontab -e:
#   0 3 * * * cd /path/to/FirstProject && sh scripts/backup-mongo.sh >> backups/backup.log 2>&1
# Restore a backup with:
#   docker compose exec -T mongo mongorestore --archive --gzip --drop < backups/<file>.archive.gz
set -eu

mkdir -p backups
FILE="backups/nodewebapp-$(date +%Y%m%d-%H%M%S).archive.gz"

docker compose exec -T mongo mongodump --db nodewebapp --archive --gzip > "$FILE"
echo "Saved $FILE"

find backups -name 'nodewebapp-*.archive.gz' -mtime +14 -delete
