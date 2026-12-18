#!/usr/bin/env bash
# Dijalankan otomatis oleh GitHub Actions lewat SSH setiap ada image baru di main.
# Kunci GitHub Actions di server hanya boleh menjalankan skrip ini, tidak bisa perintah lain.
set -euo pipefail

cd /opt/fourease

echo "Mengunduh image terbaru..."
docker compose pull web

echo "Menjalankan ulang container yang berubah..."
docker compose up -d

echo "Menghapus image lama..."
docker image prune -f

echo "Status container:"
docker compose ps