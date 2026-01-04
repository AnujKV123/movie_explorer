#!/bin/sh

# Exit on erro
set -e

echo "Waiting for PostgreSQL at db:5432..."

# Native Python check to see if DB is accepting connections
python3 -c "
import socket
import time
import sys

port = 5432
host = 'db'
while True:
    try:
        with socket.create_connection((host, port), timeout=1):
            print('PostgreSQL started')
            break
    except (OSError, ConnectionRefusedError):
        print('Waiting for PostgreSQL...')
        time.sleep(1)
"

echo "Seeding database..."
# Run the seed script as a module
python seed.py

echo "Starting FastAPI with Uvicorn..."
exec uvicorn main:app --host 0.0.0.0 --port 8000 --reload