#!/usr/bin/env bash
# Menyiapkan database website (fourease_web) di container Postgres yang sudah ada.
# Cukup dijalankan SEKALI di awal. Aman diulang: yang sudah ada tidak dibuat ulang,
# dan password yang sudah tersimpan dipakai lagi.
#
# Yang dibuat:
#   - user web_owner (pemilik, hanya untuk migrasi) dan web_app (dipakai website)
#   - database fourease_web, tertutup untuk user lain (termasuk user agent)
#   - DATABASE_URL di .env (koneksi web_app)
#   - secrets/web_db_owner_url (koneksi web_owner, hanya untuk migrasi)
#
# Password dibuat acak dan TIDAK ditampilkan di layar.
# Jalankan di server: cd /opt/fourease && ./web-db-bootstrap.sh
set -Eeuo pipefail
umask 077
cd /opt/fourease

ENV_FILE=.env
OWNER_URL_FILE=secrets/web_db_owner_url
DB_NAME=fourease_web

log() { echo "==> $*"; }
fail() { echo "GAGAL: $*" >&2; exit 1; }

psql_su() { docker compose exec -T db psql -v ON_ERROR_STOP=1 -q -U postgres "$@"; }

[[ -f "$ENV_FILE" ]] || fail "$ENV_FILE tidak ditemukan di /opt/fourease"
docker compose exec -T db pg_isready -U postgres -q ||
  fail "container db belum jalan. Jalankan: docker compose up -d db"

# ---------- 1. Password ----------
if grep -q '^DATABASE_URL=postgres://web_app:' "$ENV_FILE" && [[ -s "$OWNER_URL_FILE" ]]; then
  log "Password sudah ada, dipakai lagi."
  APP_PW=$(grep '^DATABASE_URL=' "$ENV_FILE" | sed -E 's#^DATABASE_URL=postgres://web_app:([^@]+)@.*#\1#')
  OWNER_PW=$(sed -E 's#^postgres://web_owner:([^@]+)@.*#\1#' "$OWNER_URL_FILE")
else
  log "Membuat password acak baru..."
  APP_PW=$(openssl rand -hex 24)
  OWNER_PW=$(openssl rand -hex 24)
fi
[[ "$APP_PW" =~ ^[0-9a-f]{48}$ && "$OWNER_PW" =~ ^[0-9a-f]{48}$ ]] ||
  fail "format password tidak dikenal. Periksa DATABASE_URL di .env dan $OWNER_URL_FILE"

# ---------- 2. User database ----------
log "Menyiapkan user web_owner dan web_app..."
psql_su -d postgres <<SQL
DO \$\$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'web_owner') THEN
    CREATE ROLE web_owner;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'web_app') THEN
    CREATE ROLE web_app;
  END IF;
END \$\$;
ALTER ROLE web_owner WITH LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION PASSWORD '${OWNER_PW}';
ALTER ROLE web_app WITH LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION PASSWORD '${APP_PW}';
ALTER ROLE web_app SET statement_timeout = '15s';
ALTER ROLE web_app SET lock_timeout = '5s';
ALTER ROLE web_app SET idle_in_transaction_session_timeout = '60s';
ALTER ROLE web_app SET search_path = web;
ALTER ROLE web_owner SET search_path = web;
SQL

# ---------- 3. Database ----------
if [[ "$(psql_su -d postgres -tAc "SELECT 1 FROM pg_database WHERE datname = '${DB_NAME}'")" == "1" ]]; then
  log "Database ${DB_NAME} sudah ada."
else
  log "Membuat database ${DB_NAME}..."
  psql_su -d postgres -c "CREATE DATABASE ${DB_NAME} OWNER web_owner ENCODING 'UTF8' TEMPLATE template0"
fi
psql_su -d postgres <<SQL
REVOKE ALL ON DATABASE ${DB_NAME} FROM PUBLIC;
GRANT CONNECT ON DATABASE ${DB_NAME} TO web_owner, web_app;
SQL
# Schema public tidak dipakai. Data website ada di schema web.
psql_su -d "${DB_NAME}" -c "REVOKE ALL ON SCHEMA public FROM PUBLIC"

# ---------- 4. Simpan koneksi ----------
log "Menyimpan DATABASE_URL di .env..."
cp -p "$ENV_FILE" "$ENV_FILE.bak-$(date +%Y%m%d%H%M)"
tmp=$(mktemp "$ENV_FILE.XXXXXX")
grep -v '^DATABASE_URL=' "$ENV_FILE" >"$tmp" || true
echo "DATABASE_URL=postgres://web_app:${APP_PW}@db:5432/${DB_NAME}" >>"$tmp"
chmod --reference="$ENV_FILE" "$tmp"
mv "$tmp" "$ENV_FILE"

log "Menyimpan koneksi owner di ${OWNER_URL_FILE}..."
mkdir -p secrets
chmod 700 secrets
echo "postgres://web_owner:${OWNER_PW}@db:5432/${DB_NAME}" >"$OWNER_URL_FILE"
# Dibaca dari dalam container (user lain), jadi file boleh dibaca;
# folder secrets tetap tertutup untuk user lain di server.
chmod 644 "$OWNER_URL_FILE"

log "Selesai. Langkah berikutnya: ./web-migrate.sh"
