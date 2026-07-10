# API Conventions

## Location
All API calls go through `src/lib/api/` — never `fetch`/`axios` directly
inside a component.

## Request/Response Shape
[Document your standard response envelope, e.g.:]
```json
{ "success": true, "data": {}, "error": null }
```

## Rules
- Typed request and response for every endpoint
- Every call handles loading and error states explicitly
- Retry policy for network failures: [e.g. 1 retry, exponential backoff]
- Never invent an endpoint that hasn't been confirmed to exist — ask first

## Endpoints (keep updated)
| Method | Path | Purpose |
|---|---|---|
| GET | `/api/...` | |
| POST | `/api/...` | |

## Auth
[How requests are authenticated — token location, refresh flow]
