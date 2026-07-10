# Testing

## Levels Required
- Unit tests: [required for lib/utils/hooks]
- Integration tests: [required for API routes]
- E2E tests: [tool, e.g. Playwright — required for critical user flows only]

## Coverage
Minimum target: [e.g. 80%] on `src/lib/` — not enforced on UI-only files.

## Location Convention
[`__tests__/` alongside the file, or co-located `Component.test.tsx`]

## Rules
- New logic in `src/lib/` requires a matching unit test in the same PR
- Snapshot tests only for stable, rarely-changing UI — not for everything
- Never delete a failing test to make CI pass — fix the code or the test

## Commands
```
Unit:        [command]
E2E:         [command]
Coverage:    [command]
```
