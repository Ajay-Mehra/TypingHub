#!/bin/bash
set -euo pipefail
IFS=$'\n\t'

echo "=== Auto Deployment Started ==="

# SSH identity used for the git fetch below.
#
# StrictHostKeyChecking=no was disabling host-key verification entirely, so the
# fetch would accept any server presenting itself as the git host. `accept-new`
# still auto-adds a key the first time (keeping unattended deploys working) but
# refuses to connect if a known host's key ever CHANGES — which is the case that
# actually indicates an interception.
export GIT_SSH_COMMAND="ssh -i /home/typinghub/.ssh/id_ed25519 -o StrictHostKeyChecking=accept-new"

cd /var/www/Typinghub || { echo "Directory /var/www/Typinghub not found"; exit 1; }

echo "Pulling latest code from GitHub..."
git fetch --prune origin main
git reset --hard origin/main

echo "Restoring folder ownership..."
sudo chown -R sarkari:sarkari /var/www/Typinghub || true

echo "Installing backend dependencies..."
cd backend
# `npm ci` installs exactly what package-lock.json pins and fails if the lock
# file is out of sync. `npm install` can silently resolve to newer transitive
# versions, so the code deployed to production differs from what was tested.
sudo -u sarkari npm ci --omit=dev

echo "Installing frontend dependencies & building React app..."
cd ../react-frontend
# devDependencies are required here: react-scripts and cross-env are both dev
# deps and the build cannot run without them.
sudo -u sarkari npm ci
sudo -u sarkari npm run build

echo "Reloading backend server..."
cd ../backend
# Reload through the ecosystem file with --env production. Reloading by process
# name alone reuses whatever env the process was first started with, and the
# default env block in ecosystem.config.js is NODE_ENV=development — which
# disables secure cookies and leaks stack traces on the live site.
sudo -u sarkari pm2 reload ecosystem.config.js --env production --update-env

# Basic healthcheck against the real endpoint exposed by server.js.
BACKEND_PORT="${BACKEND_PORT:-9501}"
sleep 3
if ! curl -fsS "http://127.0.0.1:${BACKEND_PORT}/api/health" >/dev/null 2>&1; then
  echo "Healthcheck FAILED against http://127.0.0.1:${BACKEND_PORT}/api/health"
  sudo -u sarkari pm2 logs typinghub-backend --lines 40 --nostream || true
  exit 1
fi
echo "Healthcheck passed."

echo "=== Deployment Successfully Completed! ==="
