#!/bin/bash
# Stop execution if any command fails (downtime protection)
# Trigger auto-deploy test
set -e

# Explicitly set SSH key for Git operations in non-interactive shell
export GIT_SSH_COMMAND="ssh -i /home/typinghub/.ssh/id_ed25519 -o StrictHostKeyChecking=no"

echo "=== Auto Deployment Started ==="

# 1. Pull latest code (using the set SSH key)
echo "Pulling latest code from GitHub..."
git fetch origin
git reset --hard origin/main

# 2. Update permissions to avoid file lockouts
echo "Restoring folder ownership..."
sudo chown -R sarkari:sarkari /var/www/Typinghub

# 3. Install backend dependencies
echo "Installing backend dependencies..."
cd /var/www/Typinghub/backend
sudo -u sarkari npm install --production

# 4. Install frontend dependencies and build
echo "Installing frontend dependencies & building React app..."
cd /var/www/Typinghub/react-frontend
sudo -u sarkari npm install
sudo -u sarkari npm run build

# 5. Reload PM2 process smoothly
echo "Reloading backend server..."
sudo -u sarkari pm2 reload typinghub-backend --update-env

echo "=== Deployment Successfully Completed! ==="
