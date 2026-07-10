# Database

## ORM
[e.g. Prisma / Drizzle] — no raw SQL outside the ORM layer.

## Migrations
- Never edit or delete an existing migration
- Always create a new migration for schema changes
- Migration files live in: [path]

## Seeding
[How to seed local dev data, command]

## Schema Changes
Require explicit approval before implementing (see AGENTS.md Boundaries).

## Soft Delete
[If used: which tables, how `deletedAt`/`isActive` is handled in queries]

## Current Schema Reference
[Point to the schema file, e.g. `prisma/schema.prisma` — don't duplicate
the full schema here, just point to it]
