# Deployment

## Environments
- Local: `.env.local`
- Staging: `[url]`
- Production: `[url]`, env: `.env.production`

## CI/CD
[e.g. GitHub Actions — pipeline file location, what runs on PR vs on merge
to main: lint → test → build → deploy]

## Hosting
[e.g. Vercel / Netlify / VPS — deploy command, build output dir]

## Rollback
[How to roll back a bad deploy — exact steps or command]

## Monitoring
[Uptime monitor, error tracker (e.g. Sentry), where alerts go]

## Pre-Deploy Checklist
- Lint passes
- Tests pass
- Build succeeds locally
- Env vars set in the hosting dashboard
- No console.log left in production code paths
