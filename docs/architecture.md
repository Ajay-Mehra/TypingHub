# Architecture

## Pattern
[Feature-first / Route-first / Atomic Components / MVC / Clean Architecture
— pick one]

## Layers
- **UI components:** `src/components/ui/` — dumb, reusable, no business logic
- **Feature components:** `src/features/[name]/` — feature-specific composition
- **Business logic:** `src/lib/` — pure functions, no UI imports
- **API layer:** `src/lib/api/` — all network calls live here only
- **State:**
  - Local state first (`useState`)
  - Global state only when genuinely shared: [Zustand / Redux Toolkit / Context]
  - Server state: [TanStack Query] — don't hand-roll fetch + useState + loading flags

## Dependency Direction
UI → Features → lib (never the reverse). Components never import directly
from `api/`; they call a hook/service in `lib/` which calls `api/`.

## Folder Rules
- Never create a new top-level folder unless required — search first
- Max nesting depth: [e.g. 3]
- No duplicate utilities — check `src/lib/utils/` before writing a new one

## Routing
[How routes are structured, dynamic route conventions, layout nesting rules]

## Import Rules
- Always use the absolute alias (`@/...`)
- Never use relative chains like `../../../`
