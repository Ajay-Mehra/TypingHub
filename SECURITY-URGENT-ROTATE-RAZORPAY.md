# 🚨 URGENT — Rotate your Razorpay key secret now

**Status: ACTIVE EXPOSURE. This one needs you, not a code change.**

## What I found

Your **live Razorpay key secret** and **live key ID** were hardcoded as fallback values in
`backend/controllers/orderController.js` and committed to git:

```
commit c0dfe44  "feat: implement dynamic blog preview, fix backend stability, ..."
backend/controllers/orderController.js:293
    const keySecret = process.env.RAZORPAY_KEY_SECRET || '<your live secret>';
```

Three facts that make this urgent:

1. That commit **is on `origin/main`** at `https://github.com/Ajay-Mehra/TypingHub.git`.
2. The leaked secret is **byte-for-byte identical to the value in your current `backend/.env`** —
   it has never been rotated and is still your production key.
3. The current working tree is clean, so the value is invisible in the code today. It is only
   reachable through git history — which is exactly why it has gone unnoticed.

## What an attacker with this secret can do

The key secret authenticates server-to-server calls to the Razorpay API as your merchant account:

- Read every payment, order and refund you have ever processed — including customer names,
  email addresses, phone numbers and amounts
- Capture or void authorised payments
- **Issue refunds to arbitrary destinations**
- Forge valid `razorpay_signature` values, which defeats every payment-verification check in
  this codebase (including the ones I hardened today)

That last point matters: the signature verification fixes I made are worthless while the signing
secret is public.

## Do this now, in order

1. **Rotate the key** — Razorpay Dashboard → Settings → API Keys → *Regenerate Live Key*.
   This invalidates the leaked secret immediately.
2. **Put the new values in `backend/.env` on the server** (`RAZORPAY_KEY_ID`,
   `RAZORPAY_KEY_SECRET`) and restart: `pm2 reload ecosystem.config.js --env production`.
3. **Review recent Razorpay activity** — Dashboard → Transactions → Refunds, and check for
   refunds or settlements you did not initiate.
4. **Make the GitHub repo private** if it is public, until step 5 is done.

## Then clean the history

Rotation is what actually stops the attack; history rewriting is cleanup. Once the key is
rotated:

```bash
pip install git-filter-repo
git filter-repo --path backend/config.js --path docs/ENV.md --path backend/setup-ai.js --invert-paths
git push origin --force --all
git push origin --force --tags
```

Every collaborator must re-clone after a force push. Note this rewrites all commit hashes.

## Already-rotated credentials (no action needed)

I checked these against history too. All three were previously exposed but have since been
rotated, so the leaked values are dead:

| Credential | In git history | Still live? |
|---|---|---|
| `RAZORPAY_KEY_SECRET` | yes (`c0dfe44`) | **YES — rotate now** |
| `RAZORPAY_KEY_ID` | yes (`c0dfe44`) | **YES — rotate now** |
| `ACCESS_TOKEN_SECRET` | yes (`54b157e`, `backend/config.js`) | no — already rotated |
| `REFRESH_TOKEN_SECRET` | yes (`54b157e`, `backend/config.js`) | no — already rotated |
| `JWT_SECRET` | yes (`54b157e`, `backend/config.js`) | no — already rotated |
| MongoDB Atlas user + password | yes (`docs/ENV.md`) | no — already rotated |
| `OPENROUTER_API_KEY` | yes (`2318f76`, `backend/config.js`) | no — already rotated |

Because history rewriting is disruptive and irreversible, I have not run any of it. The commands
above are for you to run when you are ready.

## Separately: two plaintext Aadhaar images on disk

`backend/secure-uploads/` contains two **unencrypted** Aadhaar card scans:

```
aadharImage-1749586268406-46461628.png
aadharImage-1749586427405-182996272.png
```

I verified they are plaintext (PNG magic bytes at offset 0, not the AES-GCM envelope the app
writes). Good news: they were **never committed to git** — I checked, and `secure-uploads/` has
always been ignored.

The existing cleanup script silently missed them (it only scanned `backend/uploads/` for names
starting with `aadhar-`, while these are named `aadharImage-` and live in `secure-uploads/`).
I fixed the script. Preview and then run it:

```bash
node backend/scripts/cleanupLegacyAadharUploads.js --dry-run
```

```bash
node backend/scripts/cleanupLegacyAadharUploads.js
```

It moves them into `secure-uploads/legacy-quarantine/` and encrypts them at rest. Delete them
once your retention policy allows. Set `AADHAR_ENCRYPTION_KEY` in `.env` first — the app now
refuses to handle Aadhaar documents in production without a dedicated key.
