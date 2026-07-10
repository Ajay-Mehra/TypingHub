# AI Workflow

## Before Coding
1. Read `AGENTS.md` and any relevant `docs/*.md` for this task
2. Search the existing codebase for a similar implementation
3. Reuse existing components, hooks, API calls, and styles instead of
   writing new ones
4. If genuinely unsure about intent, ask — max 2-3 clarifying questions —
   don't assume

## While Coding
- Follow `docs/coding-standards.md` and `docs/architecture.md`
- Never invent an API endpoint, database field, or env variable that
  hasn't been confirmed to exist
- Never install a new dependency without asking first
- Stay inside the file/component/function size limits

## After Coding
1. Run lint
2. Run tests
3. Run build
4. Update `docs/project-decisions.md` if a real decision was made
5. Update the relevant `docs/*.md` if a convention changed

## Forbidden Without Explicit Approval
- Renaming or moving files/folders at scale
- Deleting an API endpoint or route
- Changing auth logic
- Changing the database schema
- Removing existing tests

## Decision Priority (when instructions conflict)
1. `AGENTS.md` / `docs/*.md`
2. Existing code patterns already in the repo
3. Framework/library conventions
4. General best practices
