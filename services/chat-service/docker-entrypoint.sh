#!/bin/sh
set -e
echo "Waiting for database at db:5432..."
DB_USER=${POSTGRES_USER:-myuser}

until pg_isready -h db -p 5432 -U "${DB_USER}"; do
  echo "Database is unavailable - sleeping"
  sleep 1
done

echo "Database is ready!"
echo "Starting application (skipping migrate/seed)..."
exec "$@"