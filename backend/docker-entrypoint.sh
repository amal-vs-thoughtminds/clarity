#!/bin/sh
set -e

echo "Waiting for Postgres at ${DB_HOST}:${DB_PORT}..."
retries=60
until node -e "
const net = require('net');
const socket = net.connect({ host: process.env.DB_HOST || 'db', port: Number(process.env.DB_PORT || 5432) }, () => {
  socket.end();
  process.exit(0);
});
socket.on('error', () => process.exit(1));
" 2>/dev/null; do
  retries=$((retries - 1))
  if [ "$retries" -le 0 ]; then
    echo "Postgres is not available — giving up."
    exit 1
  fi
  sleep 2
done

echo "Running database migrations..."
npx sequelize-cli db:migrate

echo "Starting NestJS API..."
exec node dist/main
