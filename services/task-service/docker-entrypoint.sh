#!/bin/sh

set -e
echo "[Task-Service] Veritabanı bekleniyor (Host: db, Port: 5432)..."
DB_USER=${POSTGRES_USER:-myuser}

until pg_isready -h db -p 5432 -U "${DB_USER}"; do
  echo "[Task-Service] Veritabanı hazır değil - 1 saniye bekleniyor..."
  sleep 1
done

echo "[Task-Service] Veritabanı hazır! (Migrate/Seed atlanıyor)"
echo "[Task-Service] Uygulama başlatılıyor..."
exec "$@"