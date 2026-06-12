#!/bin/sh
set -e

npx prisma migrate deploy

if [ "$SEED_DB" = "true" ]; then
  node prisma/seed.js
fi

exec "$@"
