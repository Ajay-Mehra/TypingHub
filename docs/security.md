# Security

## Always
- Validate/sanitize all user input ([Zod] at the API boundary)
- Parameterized queries / ORM only — never raw string-concatenated SQL
- Hash passwords with bcrypt/argon2 — never store plaintext
- Secrets live in `.env` only, and `.env*` is in `.gitignore`
- Security headers set: CSP, HSTS, X-Frame-Options, X-Content-Type-Options
- Rate-limit auth routes and public API routes
- File uploads: validate type + size, never trust client-provided mime type

## Ask First
- Changing auth/session logic
- Changing DB schema
- Adding a new third-party script/tracker/SDK

## Never
- Commit `.env`, API keys, or tokens to git
- Hardcode credentials or admin passwords in source
- Disable HTTPS or silence mixed-content warnings without reason
- Expose internal error/stack traces to the client

## Env Variables
List required env vars here so the agent never invents fake ones:
```
DATABASE_URL=
NEXTAUTH_SECRET=
[...]
```
