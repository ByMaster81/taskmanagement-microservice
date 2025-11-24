#!/bin/sh
set -e
INIT_FLAG_FILE="/app/db_initialized.flag"

echo "[Account-Service] Veritabanı bekleniyor (Host: db, Port: 5432)..."
DB_USER=${POSTGRES_USER:-myuser}

until pg_isready -h db -p 5432 -U "${DB_USER}"; do
  echo "[Account-Service] Veritabanı hazır değil - 1 saniye bekleniyor..."
  sleep 1
done

echo "[Account-Service] Veritabanı hazır!"
echo "[Account-Service] Veritabanı şeması 'prisma/schema.prisma' ile senkronize ediliyor..."

# 'migrate deploy' (migrasyon dosyaları gerektirir) yerine 'db push' kullan
npx prisma db push

echo "[Account-Service] Şema senkronizasyonu tamamlandı."

if [ ! -f "$INIT_FLAG_FILE" ]; then
    echo "[Account-Service] Veritabanı seed işlemi başlatılıyor (ilk kurulum)..."
    npx prisma db seed
    touch "$INIT_FLAG_FILE"
    echo "[Account-Service] Seed işlemi tamamlandı. Flag dosyası oluşturuldu."
else
    echo "[Account-Service] Veritabanı zaten seed edilmiş. Seed script'i atlanıyor."
fi

echo "[Account-Service] Uygulama başlatılıyor..."
exec "$@"