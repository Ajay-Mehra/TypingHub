# Database backup and restore

The database is MongoDB Atlas M0, which keeps no backups. The app backs itself up.

## Nightly backup

`scripts/backupDb.js` exports every collection to gzipped Extended JSON (one document per line, BSON types such as ObjectId, Date, Decimal128 and Long preserved):

```
backups/2026-10-11T2100Z/
  manifest.json        taken-at time, document counts and sizes
  users.jsonl.gz
  blogs.jsonl.gz
  ...
```

- **Where:** `BACKUP_DIR`, default `../backups` next to `backend/` (on the VPS `/var/www/Typinghub/backups`). Nginx serves only `react-frontend/build`, so the folder is never public. Git ignores it, and `deploy.sh` (`git reset --hard`) leaves it alone. An older `DB_BACKUP_DIR` setting is still honoured.
- **Kept:** the newest backup of each of the last 7 days, plus the newest backup of each of the 4 weeks before those (`BACKUP_KEEP_DAILY`, `BACKUP_KEEP_WEEKLY`). Older folders are deleted after each successful backup.
- **Log:** every run prints the collection count, document count and size per collection: `pm2 logs db-backup --lines 50 --nostream`.
- A run is skipped when the newest backup is under 6 hours old (`BACKUP_MIN_INTERVAL_HOURS`). This covers PM2 starting the job on a deploy or reboot. Use `--force` to back up anyway. A lock file (`.backup.lock`) stops two runs overlapping.

### Schedule (PM2)

`deploy.sh` creates the job once and leaves it alone on later deploys unless the schedule changes:

```
cd /var/www/Typinghub/backend
pm2 start scripts/backupDb.js --name db-backup --cron "30 2 * * *" --no-autorestart --time
pm2 save
```

The cron runs at **02:30 in the server's timezone** (`timedatectl`). The process exits when the backup finishes, so `pm2 ls` shows it as `stopped` between runs. That is expected.

**Fallback:** the API process (`startDbBackupSchedule` in `server.js`) checks every hour. It backs up only if the newest backup is more than 36 hours old (`BACKUP_FALLBACK_HOURS`), for example when the PM2 job was never created. To turn it off, set `DB_BACKUP=false`.

Run one by hand:

```
cd /var/www/Typinghub/backend
node scripts/backupDb.js --force
```

**Copy backups off the server now and then** (for example `scp -r` of the newest folder). A backup on the same VPS does not survive losing the VPS.

## Restore

`scripts/restoreDb.js` never reads the target from `.env`. Name it with `--uri`. Nothing is written without `--confirm`; without it the script prints its plan and exits.

```
# Dry run: what would be restored, and where
node scripts/restoreDb.js ../backups/2026-10-11T2100Z --uri="mongodb+srv://USER:PASS@cluster/typinghub"

# Into a fresh, empty database (the safe way to inspect a backup)
node scripts/restoreDb.js ../backups/2026-10-11T2100Z --uri="mongodb://localhost:27017/typinghub-restore" --confirm

# One or two collections next to the live ones: blogs_restored_2026-10-11T2100Z
node scripts/restoreDb.js ../backups/2026-10-11T2100Z --uri="..." --only=blogs --as-copy --confirm

# Replace live collections (empties each one first; be sure)
node scripts/restoreDb.js ../backups/2026-10-11T2100Z --uri="..." --only=users --drop --confirm
```

By default the script restores only into **empty** collections. If any target already holds documents, it refuses before writing anything. `--drop` replaces the targets and `--as-copy` writes beside them. You cannot combine the two. Indexes are not in the backup. The API recreates them from the Mongoose models when it starts against the restored database.

`tests/db_backup.test.js` covers rotation, the EJSON round trip, restore and the command-line guards, with no network.
