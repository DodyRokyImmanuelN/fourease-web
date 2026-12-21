#!/usr/bin/env bash
# Dijalankan otomatis oleh GitHub Actions lewat SSH setiap ada image baru di main.
# Kunci GitHub Actions di server hanya boleh menjalankan skrip ini, tidak bisa perintah lain.
set -euo pipefail

cd /opt/fourease

echo "Mengunduh image terbaru..."
docker compose pull web

# Migrasi dijalankan SEBELUM container diganti. Kalau gagal, deploy berhenti
# dan website versi lama tetap jalan.
if [[ -s secrets/web_db_owner_url ]]; then
  echo "Menjalankan migrasi database website..."
  ./web-migrate.sh
else
  echo "Database website belum disiapkan (web-db-bootstrap.sh), migrasi dilewati."
fi

echo "Menjalankan ulang container yang berubah..."
docker compose up -d

if [[ -s secrets/web_db_owner_url ]]; then
  echo "Menunggu website dan database siap..."
  ok=0
  for _ in $(seq 1 12); do
    if docker compose exec -T web wget -qO- http://web:3000/api/health >/dev/null 2>&1; then
      ok=1
      break
    fi
    sleep 5
  done
  if (( ok == 0 )); then
    echo "GAGAL: /api/health tidak sehat setelah 60 detik. Log terakhir:" >&2
    docker compose logs --tail 50 web >&2
    exit 1
  fi
  echo "Website sehat."
fi

echo "Menghapus image lama..."
docker image prune -f

echo "Status container:"
docker compose ps
