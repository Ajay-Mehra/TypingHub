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
export GIT_SSH_COMMAND="ssh -i /home/typinghub/.ssh/id_ed25519_typinghub -o StrictHostKeyChecking=accept-new"

cd /var/www/Typinghub || { echo "Directory /var/www/Typinghub not found"; exit 1; }

echo "Pulling latest code from GitHub..."
git fetch --prune origin main
git reset --hard origin/main

echo "Restoring folder ownership..."
sudo chown -R sarkari:sarkari /var/www/Typinghub || true

echo "Installing backend dependencies..."
cd backend
sudo -u sarkari npm install --omit=dev --no-audit --no-fund

echo "Installing frontend dependencies & building React app..."
cd ../react-frontend
sudo -u sarkari npm install --no-audit --no-fund
sudo -u sarkari npm run build
# Ensure agent files and robots.txt are present in build output
sudo -u sarkari cp public/llms.txt public/llms-full.txt public/robots.txt build/ 2>/dev/null || true

echo "Reloading backend server..."
cd ../backend
# Reloading by process name alone reuses whatever env the process was first
# started with, and that was NODE_ENV=development — which disables secure
# cookies, switches off rate limiting and leaks stack traces on the live site.
#
# ecosystem.config.js is gitignored, so it is NOT guaranteed to exist on the
# server; fall back to reloading by name with NODE_ENV forced explicitly.
if [ -f ecosystem.config.js ]; then
  sudo -u sarkari pm2 reload ecosystem.config.js --env production --update-env
else
  echo "ecosystem.config.js not found; reloading by process name with NODE_ENV=production"
  sudo -u sarkari env NODE_ENV=production pm2 reload typinghub-backend --update-env
fi

# Healthcheck against the real endpoint exposed by server.js.
# Retries rather than checking once: PM2 reload plus a Mongo connection can
# take longer than a fixed sleep, and failing a good deploy is its own outage.
BACKEND_PORT="${BACKEND_PORT:-9501}"
HEALTH_URL="http://127.0.0.1:${BACKEND_PORT}/api/health"
healthy=0
for attempt in 1 2 3 4 5 6 7 8 9 10; do
  if curl -fsS --max-time 5 "$HEALTH_URL" >/dev/null 2>&1; then
    healthy=1
    echo "Healthcheck passed on attempt ${attempt}."
    break
  fi
  sleep 3
done

if [ "$healthy" -ne 1 ]; then
  echo "Healthcheck FAILED against ${HEALTH_URL} after 10 attempts."
  sudo -u sarkari pm2 logs typinghub-backend --lines 40 --nostream || true
  exit 1
fi

# Confirm the process actually came up in production mode.
sudo -u sarkari pm2 env typinghub-backend 2>/dev/null | grep -E '^NODE_ENV' || true

# Safely verify and reload Nginx if available
if command -v nginx >/dev/null 2>&1; then
  echo "Checking Nginx configuration..."
  if sudo nginx -t >/dev/null 2>&1; then
    sudo systemctl reload nginx 2>/dev/null && echo "Nginx reloaded successfully." || echo "Nginx reload skipped."
  else
    echo "Notice: Nginx syntax check reported an issue; skipping Nginx reload."
  fi
fi

echo "=== Deployment Successfully Completed! ==="
