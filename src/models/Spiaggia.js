export class Spiaggia {
  /**
   * Restituisce le spiagge di una destinazione.
   * @param {import('node:sqlite').DatabaseSync} db
   * @param {number} destinazioneId
   */
  static findByDestinazione(db, destinazioneId) {
    return db.prepare(`
      SELECT * FROM spiagge
      WHERE destinazione_id = ?
      ORDER BY id ASC
    `).all(destinazioneId);
  }

  /**
   * Cerca spiagge per parola chiave, paese e tipo di fondale.
   * @param {import('node:sqlite').DatabaseSync} db
   * @param {{ q?: string, paese?: string, fondale?: string }} [filters]
   */
  static search(db, { q = '', paese = '', fondale = '' } = {}) {
    const conditions = [];
    const params = [];

    const cleanQ = String(q).trim();
    if (cleanQ) {
      const like = `%${cleanQ}%`;
      conditions.push(`(
        s.nome LIKE ? OR
        s.tipo_fondale LIKE ? OR
        s.servizi LIKE ? OR
        s.descrizione LIKE ? OR
        d.nome LIKE ? OR
        d.paese LIKE ? OR
        d.regione LIKE ?
      )`);
      params.push(like, like, like, like, like, like, like);
    }

    const cleanPaese = String(paese).trim();
    if (cleanPaese) {
      conditions.push('d.paese = ?');
      params.push(cleanPaese);
    }

    const cleanFondale = String(fondale).trim().toLowerCase();
    if (cleanFondale) {
      conditions.push('LOWER(s.tipo_fondale) LIKE ?');
      params.push(`%${cleanFondale}%`);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    return db.prepare(`
      SELECT
        s.*,
        d.slug AS destinazione_slug,
        d.nome AS destinazione_nome,
        d.paese AS destinazione_paese,
        d.regione AS destinazione_regione,
        d.accent_color AS destinazione_colore
      FROM spiagge s
      JOIN destinazioni d ON d.id = s.destinazione_id
      ${whereClause}
      ORDER BY d.nome ASC, s.id ASC
    `).all(...params);
  }

  /**
   * Restituisce l'elenco dei paesi disponibili nel catalogo spiagge.
   * @param {import('node:sqlite').DatabaseSync} db
   */
  static getPaesiDisponibili(db) {
    return db.prepare(`
      SELECT DISTINCT paese
      FROM destinazioni
      ORDER BY paese ASC
    `).all().map((r) => r.paese);
  }

  /**
   * Restituisce il numero totale di spiagge nel database.
   * @param {import('node:sqlite').DatabaseSync} db
   */
  static countAll(db) {
    return db.prepare('SELECT COUNT(*) AS count FROM spiagge').get().count;
  }
}
