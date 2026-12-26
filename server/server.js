import 'dotenv/config';
import { createApp } from './app.js';
import { getDb } from './db.js';
const PORT = Number(process.env.PORT) || 3001;

await getDb().ready;
const app = createApp();

app.listen(PORT, () => {
  console.log(`Garuda Nakuli & Nakshatra Numerology API server listening on http://localhost:${PORT}`);
});