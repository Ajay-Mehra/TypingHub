# Coding Standards

## Naming
- Components: `PascalCase`
- Functions/variables: `camelCase`
- Routes/files: `kebab-case`
- Constants: `UPPER_CASE`

## TypeScript
- Strict mode on
- Never use `any` — use `unknown` + narrowing
- Interfaces for objects, types for unions
- Export shared types separately (e.g. `src/types/`)

## File/Function Size
- Max file: ~300 lines
- Max component: ~200 lines
- Max function: ~40 lines
- Split when exceeded rather than growing the file

## Forms
- Library: [React Hook Form]
- Validation: [Zod]
- Debounce search inputs
- Disable submit while pending
- Always show inline validation errors

## Error Handling
- All async code wrapped in try/catch
- User-facing messages must be friendly — never leak stack traces
- Errors logged centrally (see logging below)

## Logging
- Dev: `console` allowed
- Production: no `console.log` — use the project logger
  ([e.g. Pino / Winston / Sentry])

## Dependency Policy
- Ask before adding a new dependency
- Prefer an existing installed package or a native API first

## Comments
Explain *why*, not *what* — code should be self-explanatory for the "what."
