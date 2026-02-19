#!/bin/sh
set -e

echo "Running Prisma migrations..."
cd /app
pnpm exec prisma migrate deploy

echo "Starting API server..."
exec node /app/dist/src/main.js
