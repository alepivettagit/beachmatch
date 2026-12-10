import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DEFAULT_DB_PATH = path.resolve(__dirname, '../../data/beachmatch.db');

let dbInstance = null;

/**
 * Inizializza le tabelle del database secondo il modello MVC di BeachMatch.
 * @param {DatabaseSync} db
 */
export function initSchema(db) {
  db.exec(`
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS destinazioni (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      nome TEXT NOT NULL,
      paese TEXT NOT NULL,
      regione TEXT NOT NULL,
      descrizione TEXT NOT NULL,
      aeroporto_locale TEXT NOT NULL,
      stagione_migliore TEXT NOT NULL,
      budget_medio_giorno INTEGER NOT NULL,
      tag_ideale TEXT NOT NULL,
      accent_color TEXT NOT NULL DEFAULT '#1F8A70'
    );

    CREATE TABLE IF NOT EXISTS spiagge (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      destinazione_id INTEGER NOT NULL,
      nome TEXT NOT NULL,
      tipo_fondale TEXT NOT NULL,
      servizi TEXT NOT NULL,
      descrizione TEXT NOT NULL,
      FOREIGN KEY (destinazione_id) REFERENCES destinazioni(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS criteri (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      codice TEXT NOT NULL UNIQUE,
      nome TEXT NOT NULL,
      descrizione TEXT NOT NULL,
      peso REAL NOT NULL
    );

    CREATE TABLE IF NOT EXISTS punteggi (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      destinazione_id INTEGER NOT NULL,
      criterio_id INTEGER NOT NULL,
      valore REAL NOT NULL CHECK(valore >= 1 AND valore <= 10),
      fonte TEXT NOT NULL,
      data_revisione TEXT NOT NULL,
      UNIQUE(destinazione_id, criterio_id),
      FOREIGN KEY (destinazione_id) REFERENCES destinazioni(id) ON DELETE CASCADE,
      FOREIGN KEY (criterio_id) REFERENCES criteri(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS collegamenti_aeroporti (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      destinazione_id INTEGER NOT NULL,
      aeroporto_partenza TEXT NOT NULL,
      nome_aeroporto TEXT NOT NULL,
      volo_diretto INTEGER NOT NULL DEFAULT 0,
      tempo_totale_min INTEGER NOT NULL,
      note TEXT NOT NULL,
      UNIQUE(destinazione_id, aeroporto_partenza),
      FOREIGN KEY (destinazione_id) REFERENCES destinazioni(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS click_affiliati (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      destinazione_id INTEGER NOT NULL,
      partner TEXT NOT NULL,
      contesto TEXT NOT NULL DEFAULT 'scheda',
      creato_il TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (destinazione_id) REFERENCES destinazioni(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS iscritti (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT NOT NULL UNIQUE,
      consenso INTEGER NOT NULL CHECK(consenso = 1),
      creato_il TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);
}

/**
 * Restituisce l'istanza singleton di DatabaseSync, creandola se necessario.
 * @param {string} [customPath]
 * @returns {DatabaseSync}
 */
export function getDb(customPath) {
  if (dbInstance && !customPath) {
    return dbInstance;
  }

  const dbPath = customPath || process.env.BEACHMATCH_DB_PATH || DEFAULT_DB_PATH;
  if (dbPath !== ':memory:') {
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  }

  const db = new DatabaseSync(dbPath);
  initSchema(db);

  if (!customPath) {
    dbInstance = db;
  }
  return db;
}

export function closeDb() {
  if (dbInstance) {
    dbInstance.close();
    dbInstance = null;
  }
}
