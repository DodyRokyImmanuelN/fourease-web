#!/usr/bin/env bash
# Menjalankan migrasi database website memakai image web terbaru.
# Koneksi owner dibaca dari secrets/web_db_owner_url (dibuat oleh web-db-bootstrap.sh).
# Dipanggil otomatis oleh deploy.sh. Manual: cd /opt/fourease && ./web-migrate.sh
set -euo pipefail
cd /opt/fourease

OWNER_URL_FILE=secrets/web_db_owner_url
[[ -s "$OWNER_URL_FILE" ]] || {
  echo "GAGAL: $OWNER_URL_FILE belum ada. Jalankan dulu ./web-db-bootstrap.sh" >&2
  exit 1
}

docker compose run --rm --no-deps -T \
  -v "/opt/fourease/${OWNER_URL_FILE}:/run/secrets/web_db_owner_url:ro" \
  -e DATABASE_OWNER_URL_FILE=/run/secrets/web_db_owner_url \
  web node migrate.mjs
