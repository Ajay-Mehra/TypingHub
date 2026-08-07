#!/bin/bash
set -euo pipefail
IFS=$'\n\t'

echo "=== Auto Deployment Started ==="

# If your setup needs a specific SSH key on the VPS for git, keep it.
# We keep the existing GIT_SSH_COMMAND line from repository (do not change unless necessary).
export GIT_SSH_COMMAND="ssh -i /home/typinghub/.ssh/id_ed25519 -o StrictHostKeyChecking=no"

cd /var/www/Typinghub || { echo "Directory /var/www/Typinghub not found"; exit 1; }

echo "Pulling latest code from GitHub..."
git fetch --prune origin main
git reset --hard origin/main

echo "Restoring folder ownership..."
sudo chown -R sarkari:sarkari /var/www/Typinghub || true

echo "Installing backend dependencies..."
cd backend
sudo -u sarkari npm install --omit=dev

echo "Installing frontend dependencies & building React app..."
cd ../react-frontend
sudo -u sarkari npm install
sudo -u sarkari npm run build

echo "Reloading backend server..."
sudo -u sarkari pm2 reload typinghub-backend --update-env

# Basic healthcheck: Replace PORT with your backend port if you have a health endpoint.
# If you don't have a /health endpoint, it's okay to keep this or comment it out.
sleep 2
if ! curl -fsS http://localhost:PORT/health >/dev/null 2>&1; then
  echo "Healthcheck failed (or endpoint missing)."
  # Optionally: exit 1
fi

echo "=== Deployment Successfully Completed! ==="
