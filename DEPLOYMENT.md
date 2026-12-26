# Free deployment

The free deployment uses a Render Free web service, Neon Free PostgreSQL, and Cloudinary Free for gallery uploads. Check each provider's current limits before launch:

- [Render pricing](https://render.com/pricing)
- [Neon pricing](https://neon.com/pricing)
- [Cloudinary pricing](https://cloudinary.com/pricing)

## Create the Neon database

1. Create a Neon project on its Free plan.
2. Copy the PostgreSQL connection string from the Neon dashboard. Keep its SSL settings.
3. Add it to the Render service as `DATABASE_URL`. Do not commit it or place it in frontend variables.

## Create Cloudinary storage

1. Create a Cloudinary account on its Free plan.
2. Copy the account's `CLOUDINARY_URL`.
3. Add it to the Render service as `CLOUDINARY_URL`. Treat it as a secret.

## Create the separate Render service

1. Push the `codex/neon-cloudinary-free` branch to GitHub.
2. In Render, select **New → Blueprint**, connect `Deeksha581/Nakuli-Numerology-Prototype`, and choose that branch.
3. Render reads `render.yaml`; verify the new service is named `nakuli-numerology-free` and uses the Free plan.
4. Add `DATABASE_URL` and `CLOUDINARY_URL` when Render prompts for the unsynced variables. Keep the generated `ADMIN_KEY` and `SESSION_SECRET` private.
5. Deploy, then verify `/api/health` on the new service URL.

This creates a fresh database; it does not copy records from the existing Render service or local SQLite database. The existing service remains on its current branch.

Free services can sleep or scale to zero, and provider quotas apply. This setup is for a low-traffic demo, not a guarantee of always-on availability or backup. Configure email separately if live email delivery is needed. Run `npm test`, `npm run typecheck`, and `npm run build` before deploying.
