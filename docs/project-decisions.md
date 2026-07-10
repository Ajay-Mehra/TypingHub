# Project Decision Log

Keep this updated. This gives the AI agent (and future you) context on
*why* things are the way they are, not just what they are.

## Format
```
### YYYY-MM-DD — [Short title]
**Decision:** what was decided
**Reason:** why
**Impact:** what it affects / what changed
**Status:** done / in progress / reverted
```

---

### 2026-07-01 — [Example] Moved auth to Clerk
**Decision:** Replaced custom JWT auth with Clerk.
**Reason:** Faster to ship, built-in MFA/social login.
**Impact:** `src/lib/auth/` now wraps Clerk SDK; old JWT logic removed.
**Status:** done

---

## Pending / Known Debt
- [e.g. Payment gateway integration — not started]
- [e.g. Dashboard redesign — planned, not scheduled]
