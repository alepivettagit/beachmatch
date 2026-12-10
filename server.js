import { getDb, closeDb } from './src/config/database.js';
import { seedDatabase } from './data/seed.js';
import { createApp } from './src/app.js';

const PORT = Number(process.env.PORT) || 3000;
const db = getDb();
seedDatabase(db);

const app = createApp(db);

const server = app.listen(PORT, () => {
  console.log(`BeachMatch attivo su http://localhost:${PORT}`);
});

process.on('SIGINT', () => {
  server.close(() => {
    closeDb();
    process.exit(0);
  });
});
