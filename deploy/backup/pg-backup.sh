#!/usr/bin/env bash
# Backup harian database Postgres Fourease.
#
# Alur:
#   1. pg_dump database "fourease" (agent), "fourease_web" (website), daftar user (roles),
#      dan arsip gambar unggahan admin (volume fourease_web_media)
#   2. UJI PEMULIHAN: dump dipulihkan ke container Postgres sementara, lalu dicek isinya
#   3. Enkripsi dengan age (server hanya punya kunci publik, tidak bisa membuka backup)
#   4. Upload ke Google Drive lewat rclone, lalu checksum dicek ulang
#   5. Hapus backup lama (7 harian, 4 mingguan), lapor ke healthchecks.io
#
# Dijalankan oleh systemd timer fourease-backup.timer. Manual: ./pg-backup.sh
set -Eeuo pipefail
umask 077

BASE=/opt/fourease
DIR="$BASE/backup"
# shellcheck source=/dev/null
source "$DIR/backup.env"

: "${RCLONE_REMOTE:?RCLONE_REMOTE belum diisi di backup.env}"
RECIPIENTS="$DIR/age-recipients.txt"
WORK="$DIR/work"
LOCAL_KEEP=3
DAILY_KEEP_DAYS=8
WEEKLY_KEEP_DAYS=29
TEST_CONTAINER="fourease-restore-test"
TS="$(date +%Y-%m-%d_%H%M)"
NAME="fourease_${TS}"

log() { echo "[$(date '+%F %T')] $*"; }

ping_hc() {
  if [[ -n "${HC_URL:-}" ]]; then
    curl -fsS -m 10 --retry 3 --data-raw "${2:-}" "${HC_URL}${1}" >/dev/null || true
  fi
}

cleanup() {
  docker rm -f "$TEST_CONTAINER" >/dev/null 2>&1 || true
  rm -f "$WORK/$NAME.dump" "$WORK/$NAME.web.dump" "$WORK/$NAME.roles.sql" "$WORK/$NAME.media.tar.gz"
}

on_error() {
  local line=$1
  log "GAGAL di baris $line"
  ping_hc "/fail" "Backup gagal di baris $line pada $(hostname) $(date '+%F %T')"
}

trap 'on_error $LINENO' ERR
trap cleanup EXIT

[[ -s "$RECIPIENTS" ]] || { log "Kunci publik age belum ada: $RECIPIENTS"; exit 1; }
mkdir -p "$WORK"
ping_hc "/start"

compose() { docker compose -f "$BASE/compose.yaml" "$@"; }

# ---------- 1. Dump ----------
log "Dump database..."
compose exec -T db pg_dump -U postgres -d fourease --format=custom --compress=6 \
  >"$WORK/$NAME.dump"
compose exec -T db pg_dumpall -U postgres --roles-only >"$WORK/$NAME.roles.sql"
[[ -s "$WORK/$NAME.dump" ]] || { log "Dump kosong"; exit 1; }
log "Ukuran dump: $(du -h "$WORK/$NAME.dump" | cut -f1)"

# Database website baru ada setelah web-db-bootstrap.sh dijalankan.
HAS_WEB=0
if [[ "$(compose exec -T db psql -U postgres -At -c "select 1 from pg_database where datname = 'fourease_web'")" == "1" ]]; then
  HAS_WEB=1
  compose exec -T db pg_dump -U postgres -d fourease_web --format=custom --compress=6 \
    >"$WORK/$NAME.web.dump"
  [[ -s "$WORK/$NAME.web.dump" ]] || { log "Dump website kosong"; exit 1; }
  log "Ukuran dump website: $(du -h "$WORK/$NAME.web.dump" | cut -f1)"
fi

# Gambar unggahan admin. Dibaca lewat container sementara (image postgres yang sudah
# ada di server), karena folder volume Docker hanya bisa dibaca root.
HAS_MEDIA=0
MEDIA_FILES=0
if docker volume inspect fourease_web_media >/dev/null 2>&1; then
  HAS_MEDIA=1
  docker run --rm --network none -v fourease_web_media:/media:ro postgres:18-alpine \
    tar czf - -C /media . >"$WORK/$NAME.media.tar.gz"
  # Uji arsip bisa dibaca dan hitung jumlah gambar di dalamnya.
  MEDIA_FILES=$(tar tzf "$WORK/$NAME.media.tar.gz" | grep -c '\.webp$' || true)
  log "Arsip gambar: $MEDIA_FILES file, $(du -h "$WORK/$NAME.media.tar.gz" | cut -f1)"
fi

# ---------- 2. Uji pemulihan ----------
log "Uji pemulihan ke container sementara..."
docker rm -f "$TEST_CONTAINER" >/dev/null 2>&1 || true
docker run -d --name "$TEST_CONTAINER" --network none --memory 512m \
  -e POSTGRES_HOST_AUTH_METHOD=trust \
  --tmpfs /var/lib/postgresql:rw,size=1g \
  postgres:18-alpine >/dev/null

# Entrypoint menyalakan server sementara untuk inisialisasi lalu menyalakan ulang,
# jadi tunggu sampai inisialisasi selesai DAN server siap.
ready=0
for _ in $(seq 1 60); do
  if grep -q "PostgreSQL init process complete" < <(docker logs "$TEST_CONTAINER" 2>&1) &&
    docker exec "$TEST_CONTAINER" pg_isready -U postgres -q 2>/dev/null; then
    ready=1
    break
  fi
  sleep 1
done
(( ready == 1 )) || { log "Container uji tidak siap dalam 60 detik"; exit 1; }

# Pulihkan daftar user dulu. Error "role postgres already exists" wajar, jadi diabaikan.
docker exec -i "$TEST_CONTAINER" psql -U postgres -q \
  <"$WORK/$NAME.roles.sql" >/dev/null 2>&1 || true
docker exec "$TEST_CONTAINER" createdb -U postgres fourease
docker exec -i "$TEST_CONTAINER" pg_restore -U postgres -d fourease \
  --exit-on-error <"$WORK/$NAME.dump"

q() { docker exec "$TEST_CONTAINER" psql -U postgres -d fourease -At -c "$1"; }
TABLES=$(q "select count(*) from information_schema.tables where table_schema = 'app'")
MIGRATION=$(q "select coalesce(max(name), '-') from app.kysely_migration")
TASKS=$(q "select count(*) from app.tasks")
LEADS=$(q "select count(*) from app.leads")
SOURCE_TASKS=$(compose exec -T db psql -U postgres -d fourease -At -c "select count(*) from app.tasks")
if (( TABLES < 8 )); then
  log "Hasil pemulihan tidak lengkap: hanya $TABLES tabel"
  exit 1
fi
if (( TASKS > SOURCE_TASKS )); then
  log "Jumlah task hasil pemulihan ($TASKS) tidak masuk akal (asli $SOURCE_TASKS)"
  exit 1
fi
log "Pemulihan OK: $TABLES tabel, migrasi $MIGRATION, $TASKS task, $LEADS lead"

WEB_MIGRATION="-"
if (( HAS_WEB == 1 )); then
  docker exec "$TEST_CONTAINER" createdb -U postgres -O web_owner fourease_web
  docker exec -i "$TEST_CONTAINER" pg_restore -U postgres -d fourease_web \
    --exit-on-error <"$WORK/$NAME.web.dump"
  WEB_MIGRATION=$(docker exec "$TEST_CONTAINER" psql -U postgres -d fourease_web -At \
    -c "select coalesce(max(name), '-') from web.kysely_migration")
  [[ "$WEB_MIGRATION" != "-" ]] || { log "Pemulihan database website tidak lengkap"; exit 1; }
  log "Pemulihan website OK: migrasi $WEB_MIGRATION"
fi
docker rm -f "$TEST_CONTAINER" >/dev/null

# ---------- 3. Enkripsi ----------
log "Enkripsi..."
age -R "$RECIPIENTS" -o "$WORK/$NAME.dump.age" "$WORK/$NAME.dump"
age -R "$RECIPIENTS" -o "$WORK/$NAME.roles.sql.age" "$WORK/$NAME.roles.sql"
if (( HAS_WEB == 1 )); then
  age -R "$RECIPIENTS" -o "$WORK/$NAME.web.dump.age" "$WORK/$NAME.web.dump"
fi
if (( HAS_MEDIA == 1 )); then
  age -R "$RECIPIENTS" -o "$WORK/$NAME.media.tar.gz.age" "$WORK/$NAME.media.tar.gz"
fi
rm -f "$WORK/$NAME.dump" "$WORK/$NAME.web.dump" "$WORK/$NAME.roles.sql" "$WORK/$NAME.media.tar.gz"

# ---------- 4. Upload dan cek ----------
# Pastikan folder tujuan ada (folder weekly baru terisi hari Minggu).
rclone mkdir "$RCLONE_REMOTE/daily"
rclone mkdir "$RCLONE_REMOTE/weekly"

log "Upload ke $RCLONE_REMOTE/daily ..."
rclone copy "$WORK" "$RCLONE_REMOTE/daily" --include "$NAME.*" --retries 5
rclone check "$WORK" "$RCLONE_REMOTE/daily" --include "$NAME.*" --one-way
if [[ "$(date +%u)" == "7" ]]; then
  log "Hari Minggu: salin juga ke weekly"
  rclone copy "$WORK" "$RCLONE_REMOTE/weekly" --include "$NAME.*" --retries 5
  rclone check "$WORK" "$RCLONE_REMOTE/weekly" --include "$NAME.*" --one-way
fi

# ---------- 5. Bersih-bersih ----------
rclone delete "$RCLONE_REMOTE/daily" --min-age "${DAILY_KEEP_DAYS}d"
rclone delete "$RCLONE_REMOTE/weekly" --min-age "${WEEKLY_KEEP_DAYS}d"
# Simpan beberapa backup terenkripsi terakhir di server untuk pemulihan cepat.
# Nama file berisi tanggal, jadi urutan nama = urutan waktu.
# Pola [0-9].dump.age hanya cocok dengan dump agent (bukan *.web.dump.age).
shopt -s nullglob
local_dumps=("$WORK"/fourease_*[0-9].dump.age)
shopt -u nullglob
if (( ${#local_dumps[@]} > LOCAL_KEEP )); then
  for f in "${local_dumps[@]:0:${#local_dumps[@]}-LOCAL_KEEP}"; do
    rm -f "$f" "${f%.dump.age}.roles.sql.age" "${f%.dump.age}.web.dump.age" \
      "${f%.dump.age}.media.tar.gz.age"
  done
fi

log "SELESAI: $NAME"
ping_hc "" "OK $NAME: $TABLES tabel, migrasi $MIGRATION, $TASKS task, $LEADS lead, website $WEB_MIGRATION, $MEDIA_FILES gambar"
