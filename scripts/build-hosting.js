import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getDb, closeDb } from '../src/config/database.js';
import { seedDatabase, AEROPORTI_PARTENZA } from '../data/seed.js';
import { createApp } from '../src/app.js';
import { Destinazione } from '../src/models/Destinazione.js';
import { Spiaggia } from '../src/models/Spiaggia.js';
import { Criterio } from '../src/models/Criterio.js';
import { Punteggio } from '../src/models/Punteggio.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT_DIR, 'dist-hosting');

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function copyDir(src, dest) {
  ensureDir(dest);
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDir(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

function injectStaticFlag(html) {
  return html.replace(
    '</body>',
    '  <script>window.__BEACHMATCH_STATIC__ = true;</script>\n</body>'
  );
}

async function build() {
  const db = getDb();
  seedDatabase(db);

  fs.rmSync(OUT_DIR, { recursive: true, force: true });
  ensureDir(OUT_DIR);
  copyDir(path.join(ROOT_DIR, 'public'), OUT_DIR);

  const app = createApp(db);
  let server;
  let baseUrl;

  await new Promise((resolve) => {
    server = app.listen(0, () => {
      const { port } = server.address();
      baseUrl = `http://127.0.0.1:${port}`;
      resolve();
    });
  });

  try {
    const saveRoute = async (urlPath, outFile) => {
      const res = await fetch(`${baseUrl}${urlPath}`);
      const html = injectStaticFlag(await res.text());
      const fullOut = path.join(OUT_DIR, outFile);
      ensureDir(path.dirname(fullOut));
      fs.writeFileSync(fullOut, html, 'utf8');
    };

    await saveRoute('/', 'index.html');
    await saveRoute('/spiagge', 'spiagge.html');
    await saveRoute('/confronta?a=zante&b=nerja&da=VCE', 'confronta.html');
    await saveRoute('/metodo', 'metodo.html');
    await saveRoute('/privacy', 'privacy.html');
    await saveRoute('/pagina-non-trovata', '404.html');

    const destinazioni = Destinazione.findAll(db);
    for (const d of destinazioni) {
      await saveRoute(`/destinazioni/${d.slug}`, path.join('destinazioni', `${d.slug}.html`));
    }

    // Export catalog JSON for client-side comparator & search on Firebase Hosting
    const catalog = {
      aeroporti: AEROPORTI_PARTENZA,
      criteri: Criterio.findAll(db),
      destinazioni: destinazioni.map((d) => ({
        ...d,
        punteggi: Punteggio.findByDestinazione(db, d.id),
        spiagge: Spiaggia.findByDestinazione(db, d.id),
        collegamenti: Destinazione.getCollegamenti(db, d.id)
      })),
      spiagge: Spiaggia.search(db, {})
    };

    ensureDir(path.join(OUT_DIR, 'data'));
    fs.writeFileSync(path.join(OUT_DIR, 'data', 'catalog.json'), JSON.stringify(catalog), 'utf8');

    console.log(`Build hosting completata in ${OUT_DIR} (${destinazioni.length} destinazioni, ${catalog.spiagge.length} spiagge).`);
  } finally {
    await new Promise((resolve) => server.close(resolve));
    closeDb();
  }
}

build().catch((err) => {
  console.error(err);
  process.exit(1);
});
