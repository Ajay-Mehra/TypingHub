#!/bin/bash
set -euo pipefail
IFS=$'\n\t'

# Optional arguments from the GitHub workflow:
#   --prebuilt=/tmp/typinghub-deploy-<run>/frontend-build.tgz  the React build CI made and tested
#   --sha=<40-character commit>                               the commit that build came from
# Without them, or if the archive fails its checks, the frontend is built here
# as before. Building on the VPS took ~19 min against ~5 min on CI.
ORIGINAL_ARGS=("$@")
PREBUILT=""
DEPLOY_SHA=""
for arg in "$@"; do
  case "$arg" in
    --prebuilt=*) PREBUILT="${arg#*=}" ;;
    --sha=*) DEPLOY_SHA="${arg#*=}" ;;
    *) echo "Ignoring unknown argument: $arg" ;;
  esac
done
[[ "$DEPLOY_SHA" =~ ^[0-9a-f]{40}$ ]] || DEPLOY_SHA=""

DEPLOY_START=$SECONDS
# Elapsed-time markers: a slow deploy shows which step took the time.
step() { echo "[$(date '+%H:%M:%S') +$((SECONDS - DEPLOY_START))s] $*"; }

echo "=== Auto Deployment Started ==="

# Server state at the start. A busy or swapping VPS, or a build left running by
# an earlier deploy that was cut off, makes the React build several times slower.
uptime || true
free -m || true
df -h / || true
echo "Build processes already running:"
pgrep -af 'react-scripts|prerender.js|chrome' | head -10 || echo "  none"

# SSH identity used for the git fetch below.
#
# StrictHostKeyChecking=no was disabling host-key verification entirely, so the
# fetch would accept any server presenting itself as the git host. `accept-new`
# still auto-adds a key the first time (keeping unattended deploys working) but
# refuses to connect if a known host's key ever CHANGES — which is the case that
# actually indicates an interception.
export GIT_SSH_COMMAND="ssh -i /home/typinghub/.ssh/id_ed25519_typinghub -o StrictHostKeyChecking=accept-new"

cd /var/www/Typinghub || { echo "Directory /var/www/Typinghub not found"; exit 1; }
# Bash keeps reading the copy of this script it started with, so a deploy that
# changes deploy.sh would otherwise run the old steps once. Note which copy runs.
SCRIPT_HASH_AT_START=$(git hash-object deploy.sh 2>/dev/null || echo none)

step "Pulling latest code from GitHub..."
git fetch --prune origin main
if [ -n "$DEPLOY_SHA" ] && git cat-file -e "${DEPLOY_SHA}^{commit}" 2>/dev/null; then
  # The exact commit CI built and tested, so backend and frontend match.
  git reset --hard "$DEPLOY_SHA"
else
  git reset --hard origin/main
fi

if [ -z "${DEPLOY_REEXECED:-}" ] && [ "$(git hash-object deploy.sh)" != "$SCRIPT_HASH_AT_START" ]; then
  step "deploy.sh changed in this commit; restarting with the new version."
  exec env DEPLOY_REEXECED=1 bash ./deploy.sh ${ORIGINAL_ARGS[@]+"${ORIGINAL_ARGS[@]}"}
fi

step "Restoring folder ownership..."
sudo chown -R sarkari:sarkari /var/www/Typinghub || true

step "Installing backend dependencies..."
cd backend
sudo -u sarkari npm install --omit=dev --no-audit --no-fund

cd ../react-frontend
USE_PREBUILT=0
if [ -n "$PREBUILT" ] && [ -n "$DEPLOY_SHA" ] && [ -f "$PREBUILT" ]; then
  step "Unpacking the frontend build CI already made and tested..."
  rm -rf build-next
  mkdir build-next
  # Accept it only if it unpacks cleanly, has both HTML entry points and was
  # built from this exact commit (prerender stamps the build-revision meta).
  if tar -xzf "$PREBUILT" -C build-next --strip-components=1 --no-same-owner \
    && [ -f build-next/index.html ] && [ -f build-next/spa-shell.html ] \
    && grep -q "name=\"build-revision\" content=\"${DEPLOY_SHA:0:12}\"" build-next/index.html; then
    chown -R sarkari:sarkari build-next
    USE_PREBUILT=1
  else
    echo "The CI build is incomplete or from another commit; building on this server instead."
    rm -rf build-next
  fi
fi
if [ "$USE_PREBUILT" -ne 1 ]; then
  step "Installing frontend dependencies..."
  sudo -u sarkari npm install --no-audit --no-fund
  step "Building React app and prerendering..."
  sudo -u sarkari env BUILD_PATH=build-next npm run build
fi
step "Build ready."
# Ensure agent files, sitemaps, openapi specs and pricing are present in build output
sudo -u sarkari cp public/llms.txt public/llms-full.txt public/robots.txt public/openapi.json public/openapi.yaml public/pricing.md build-next/ 2>/dev/null || true
sudo -u sarkari mkdir -p build-next/.well-known 2>/dev/null || true
sudo -u sarkari cp public/.well-known/api-catalog build-next/.well-known/ 2>/dev/null || true
sudo -u sarkari node scripts/publish-build.js build-next build
step "Build published."

step "Reloading backend server..."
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

# Nightly database backup (Atlas M0 keeps none; see backend/scripts/BACKUP.md).
# A PM2 process that runs scripts/backupDb.js at 02:30 server time and exits.
# Created once; later deploys leave it alone unless the schedule changed, so
# a deploy does not restart it. Never fails the deploy: the API process still
# backs up by itself when no backup is newer than 36 hours.
step "Checking the nightly database backup job..."
BACKUP_CRON="30 2 * * *"
backup_cron_now=$(sudo -u sarkari pm2 jlist 2>/dev/null | node -e '
  let s = "";
  process.stdin.on("data", (d) => { s += d; }).on("end", () => {
    try {
      const app = JSON.parse(s.slice(s.indexOf("["))).find((p) => p.name === "db-backup");
      process.stdout.write(app ? String(app.pm2_env.cron_restart || "") : "");
    } catch (e) { /* no PM2 list */ }
  });' 2>/dev/null || true)
if [ "$backup_cron_now" = "$BACKUP_CRON" ]; then
  echo "db-backup is scheduled (${BACKUP_CRON})."
else
  sudo -u sarkari pm2 delete db-backup >/dev/null 2>&1 || true
  # Starting it runs one backup now, unless one is less than 6 hours old.
  if sudo -u sarkari pm2 start scripts/backupDb.js --name db-backup --cron "$BACKUP_CRON" --no-autorestart --time; then
    sudo -u sarkari pm2 save || true
    echo "db-backup scheduled (${BACKUP_CRON})."
  else
    echo "Warning: could not schedule db-backup; the API process fallback still backs up."
  fi
fi

# Safely verify, patch soft-404, and reload Nginx for Agent Readiness
if command -v nginx >/dev/null 2>&1; then
  echo "Checking Nginx configuration for Agent Readiness..."
  # Other websites share this VPS and its Nginx. Only a file whose server_name
  # lines all name typinghub.in is ours to patch: the old pattern
  # (typinghub|react-frontend|9501) could pick another site's config, and the
  # sed below rewrites every try_files in the file it picks. Nginx is reloaded
  # only when this script changed something, never on a plain deploy.
  NGINX_CONF=""
  for conf in /etc/nginx/sites-enabled/* /etc/nginx/conf.d/*; do
    [ -f "$conf" ] || continue
    case "$conf" in *.bak|*~|*.orig) continue ;; esac
    names=$(grep -E '^[[:space:]]*server_name[[:space:]]' "$conf" 2>/dev/null || true)
    [ -n "$names" ] || continue
    if echo "$names" | grep -qi 'typinghub\.in' && ! echo "$names" | grep -vqi 'typinghub\.in'; then
      NGINX_CONF="$conf"
      break
    fi
  done

  if [ -n "$NGINX_CONF" ]; then
    echo "Found active Nginx site configuration: $NGINX_CONF"
    # If Nginx has try_files ... index.html, it returns soft-200 on nonexistent paths.
    # Replace try_files with proxy_pass to Node.js backend so Express returns true 404s and Accept: text/markdown.
    if grep -qE "try_files[[:space:]]+.*index\.html" "$NGINX_CONF"; then
      echo "Patching Nginx soft-404 directive to proxy to Node.js backend..."
      # Keep the backup outside sites-enabled: Nginx loads every file there.
      NGINX_BACKUP="/etc/nginx/backup/$(basename "$NGINX_CONF").$(date +%Y%m%d%H%M%S)"
      mkdir -p /etc/nginx/backup
      cp "$NGINX_CONF" "$NGINX_BACKUP"
      sed -i -E 's|try_files[[:space:]]+.*index\.html;|proxy_pass http://127.0.0.1:9501;\n        proxy_http_version 1.1;\n        proxy_set_header Upgrade \$http_upgrade;\n        proxy_set_header Connection '\''upgrade'\'';\n        proxy_set_header Host \$host;\n        proxy_set_header X-Real-IP \$remote_addr;\n        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;\n        proxy_set_header X-Forwarded-Proto \$scheme;|g' "$NGINX_CONF"
      
      if nginx -t >/dev/null 2>&1; then
        echo "Nginx syntax test passed with proxy configuration."
        systemctl reload nginx 2>/dev/null && echo "Nginx reloaded successfully!" || echo "Nginx reload skipped."
      else
        echo "Warning: Nginx test failed after patch; restoring original backup."
        cp "$NGINX_BACKUP" "$NGINX_CONF"
        nginx -t >/dev/null 2>&1 && systemctl reload nginx 2>/dev/null || true
      fi
    else
      echo "Nginx is already configured without try_files index.html; no reload needed."
    fi
  else
    echo "No Nginx file serves only typinghub.in; leaving Nginx untouched."
  fi
fi

case "$PREBUILT" in
  /tmp/typinghub-deploy-*/frontend-build.tgz) rm -rf "$(dirname "$PREBUILT")" ;;
esac

step "=== Deployment Successfully Completed! ==="
