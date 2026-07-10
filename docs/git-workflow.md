# Git Workflow

## Branch Naming
- `feature/short-description`
- `fix/short-description`
- `hotfix/short-description`

## Commit Style — Conventional Commits
- `feat: add user login`
- `fix: correct sitemap generation bug`
- `docs: update AGENTS.md`
- `refactor: simplify api client`
- `test: add coverage for auth hook`

## PR Rules
- One logical change per PR — don't bundle unrelated fixes
- Fill out `.github/pull_request_template.md`
- Must pass lint + tests + build before requesting review
- Link related issue/decision if applicable

## Never Without Approval
- Force-push to `main`
- Rename/move files at scale
- Squash-merge without checking commit history is clean
