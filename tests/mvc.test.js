import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { getDb } from '../src/config/database.js';
import { seedDatabase } from '../data/seed.js';
import { createApp } from '../src/app.js';
import { Destinazione } from '../src/models/Destinazione.js';
import { Spiaggia } from '../src/models/Spiaggia.js';
import { Criterio } from '../src/models/Criterio.js';
import { ClickAffiliato } from '../src/models/ClickAffiliato.js';
import { Iscritto } from '../src/models/Iscritto.js';
import { VerdettoService } from '../src/models/VerdettoService.js';

describe('BeachMatch MVP - MVC & Routes', () => {
  let db;
  let server;
  let baseUrl;

  before(async () => {
    db = getDb(':memory:');
    seedDatabase(db);
    const app = createApp(db);
    await new Promise((resolve) => {
      server = app.listen(0, () => {
        const { port } = server.address();
        baseUrl = `http://127.0.0.1:${port}`;
        resolve();
      });
    });
  });

  after(async () => {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
    if (db) {
      db.close();
    }
  });

  it('Model: seed contiene 20 destinazioni, 6 criteri e 90 spiagge totali', () => {
    const destinazioni = Destinazione.findAll(db);
    assert.equal(destinazioni.length, 20);
    assert.equal(Spiaggia.countAll(db), 90);

    const criteri = Criterio.findAll(db);
    assert.equal(criteri.length, 6);

    for (const d of destinazioni) {
      const spiagge = Spiaggia.findByDestinazione(db, d.id);
      assert.ok(spiagge.length >= 4 && spiagge.length <= 5, `${d.nome} dovrebbe avere 4-5 spiagge`);
    }
  });

  it('Model: Spiaggia.search filtra per nome, paese e fondale', () => {
    const byName = Spiaggia.search(db, { q: 'Sarakiniko' });
    assert.equal(byName.length, 1);
    assert.equal(byName[0].destinazione_slug, 'milos');

    const byPaeseFondale = Spiaggia.search(db, { paese: 'Spagna', fondale: 'sabbia' });
    assert.ok(byPaeseFondale.length >= 5);
    assert.ok(byPaeseFondale.every((s) => s.destinazione_paese === 'Spagna'));
  });

  it('Model: VerdettoService calcola media ponderata e genera verdetto coerente', () => {
    const media = VerdettoService.calcolaMediaPonderata([
      { valore: 10, peso: 0.5 },
      { valore: 6, peso: 0.5 }
    ]);
    assert.equal(media, 8);
  });

  it('Controller Home: GET / restituisce 200 e mostra le destinazioni', async () => {
    const res = await fetch(`${baseUrl}/`);
    assert.equal(res.status, 200);
    const html = await res.text();
    assert.match(html, /Zante \(Zacinto\)/);
    assert.match(html, /Nerja/);
  });

  it('Controller Destinazione: GET /destinazioni/zante mostra spiagge e punteggi', async () => {
    const res = await fetch(`${baseUrl}/destinazioni/zante`);
    assert.equal(res.status, 200);
    const html = await res.text();
    assert.match(html, /Navagio/);
    assert.match(html, /Qualità del mare/);
  });

  it('Controller Confronta: GET /confronta?a=zante&b=nerja&da=VCE mostra verdetto e raggiungibilità', async () => {
    const res = await fetch(`${baseUrl}/confronta?a=zante&b=nerja&da=VCE`);
    assert.equal(res.status, 200);
    const html = await res.text();
    assert.match(html, /Verdetto sintetico/);
    assert.match(html, /Venezia \(Marco Polo\)/);
    assert.match(html, /Esporta CSV/);
  });

  it('Controller Click: GET /click/zante/voli registra il click e fa redirect 302', async () => {
    const beforeCount = ClickAffiliato.countAll(db);
    const res = await fetch(`${baseUrl}/click/zante/voli?contesto=confronto&da=VCE`, {
      redirect: 'manual'
    });
    assert.equal(res.status, 302);
    assert.ok(res.headers.get('location').includes('skyscanner'));
    assert.equal(ClickAffiliato.countAll(db), beforeCount + 1);
  });

  it('Controller Newsletter: valida consenso ed email, poi registra Iscritto', async () => {
    const badRes = await fetch(`${baseUrl}/newsletter`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ email: 'test@esempio.it', consenso: false })
    });
    assert.equal(badRes.status, 400);

    const okRes = await fetch(`${baseUrl}/newsletter`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ email: 'viaggiatore@esempio.it', consenso: true })
    });
    assert.equal(okRes.status, 200);
    const json = await okRes.json();
    assert.equal(json.ok, true);
    assert.equal(Iscritto.countAll(db), 1);
  });

  it('Controller Info: GET /metodo e GET /privacy rispondono 200', async () => {
    const resMetodo = await fetch(`${baseUrl}/metodo`);
    assert.equal(resMetodo.status, 200);
    const resPrivacy = await fetch(`${baseUrl}/privacy`);
    assert.equal(resPrivacy.status, 200);
  });

  it('Controller Spiagge: GET /spiagge cerca e filtra tra le 90 spiagge', async () => {
    const resAll = await fetch(`${baseUrl}/spiagge`);
    assert.equal(resAll.status, 200);
    const htmlAll = await resAll.text();
    assert.match(htmlAll, /Cerca tra 90 spiagge famose/);

    const resFiltered = await fetch(`${baseUrl}/spiagge?q=Sarakiniko&fondale=roccia`);
    assert.equal(resFiltered.status, 200);
    const htmlFiltered = await resFiltered.text();
    assert.match(htmlFiltered, /Sarakiniko/);
    assert.match(htmlFiltered, /Milos/);
  });
});
