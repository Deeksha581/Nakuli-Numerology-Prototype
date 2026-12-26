# Production deployment

The Render blueprint is intentionally configured to require `DB_PATH`: the SQLite database must not be written to Render's ephemeral service filesystem.

Before deploying:

1. Use a Render service plan that supports a persistent disk, attach a disk mounted at `/var/data`, and set `DB_PATH` to `/var/data/numerology.db`. The app will refuse to start in production without an absolute database path. An absolute path alone does not make storage persistent; verify that it is on the attached disk.
2. Keep the generated `ADMIN_KEY` and `SESSION_SECRET` values private and distinct. Do not copy local `.env` values into production.
3. Payments use the QR image at `public/payment-qr.jpeg`. Paid bookings remain pending until an Admin verifies the UPI receipt and confirms payment. Student course requests and YouTube membership requests also require manual review. Confirm course prices before asking customers to pay; draft prices must not be treated as final.
4. `ADMIN_ALERT_EMAIL` and the Gmail SMTP sender default to `info@nakshatranumerology.in`. Enable 2-Step Verification for the Google account, generate an App Password, and enter it as `SMTP_PASS` in Admin Settings (or a hosting secret); do not use the normal account password or commit the app password. Use **Send Test Email** to verify delivery. Without `SMTP_PASS`, email is not sent and notifications are marked failed or simulated. SMS alerts and OTP verification are disabled.
5. Configure a persistent-disk backup policy and test restoring a backup before accepting customer bookings.

Appointment reminders run in the API process every five minutes. Use an always-on single service instance; a sleeping service can delay reminders. If you later add multiple instances, move reminder dispatch to a shared job queue/worker with distributed locking to avoid duplicate sends.

Wallet recharges are disabled while manual payment review is in use. Existing wallet balances remain available.

The current Render blueprint uses a free plan and does not provision persistent storage. It is not production-ready for booking data until a persistent disk and an appropriate paid service plan are configured.

Run `npm test`, `npm run typecheck`, and `npm run build` before deploying.
