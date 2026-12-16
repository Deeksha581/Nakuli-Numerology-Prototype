import 'dotenv/config';
import { createApp } from './app.js';
import { getDb } from './db.js';

const PORT = Number(process.env.PORT) || 3001;

getDb();
const app = createApp();

const server = app.listen(PORT, () => {
  console.log(
    `Nagaika, Nakuli, Nakshatra Numerology API server listening on http://localhost:${PORT}`
  );
});
// Keep the HTTP listener referenced for the lifetime of the dev/API process.
// This also makes the behavior explicit under Node's watch runner.
server.ref();
// Node 24's watch runner may otherwise observe a clean early exit in some
// Windows terminal environments; keep the API process alive while serving.
const keepApiProcessAlive = setInterval(() => {}, 60_000);
keepApiProcessAlive.ref();
