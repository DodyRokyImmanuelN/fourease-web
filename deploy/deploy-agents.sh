#!/usr/bin/env bash
# Dijalankan otomatis oleh GitHub Actions repo fourease-agents lewat SSH setiap ada image baru di main.
# Kunci SSH-nya di server hanya boleh menjalankan skrip ini, tidak bisa perintah lain.
set -euo pipefail

cd /opt/fourease

echo "Mengunduh image agent terbaru..."
docker compose pull agents

echo "Menjalankan ulang container agents..."
docker compose up -d agents

echo "Menunggu agent siap..."
for _ in $(seq 1 12); do
  if docker compose exec -T web wget -qO- http://agents:8080/health >/dev/null 2>&1; then
    echo "Agent siap."
    docker image prune -f
    docker compose ps agents
    exit 0
  fi
  sleep 5
done

echo "Agent tidak siap dalam 60 detik. Log terakhir:"
docker compose logs agents --tail 30
exit 1
