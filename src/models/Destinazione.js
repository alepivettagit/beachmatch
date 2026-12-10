export class Destinazione {
  /**
   * Restituisce tutte le destinazioni con punteggio medio ponderato e numero spiagge.
   * @param {import('node:sqlite').DatabaseSync} db
   * @param {string} [query]
   */
  static findAll(db, query = '') {
    const trimmed = query.trim();
    const sql = `
      SELECT
        d.*,
        ROUND(SUM(p.valore * c.peso) / SUM(c.peso), 2) AS punteggio_medio,
        (SELECT COUNT(*) FROM spiagge s WHERE s.destinazione_id = d.id) AS num_spiagge
      FROM destinazioni d
      JOIN punteggi p ON p.destinazione_id = d.id
      JOIN criteri c ON c.id = p.criterio_id
      ${trimmed ? `WHERE (
        d.nome LIKE ? OR
        d.paese LIKE ? OR
        d.regione LIKE ? OR
        d.tag_ideale LIKE ? OR
        EXISTS (
          SELECT 1 FROM spiagge sp
          WHERE sp.destinazione_id = d.id
            AND (sp.nome LIKE ? OR sp.tipo_fondale LIKE ?)
        )
      )` : ''}
      GROUP BY d.id
      ORDER BY punteggio_medio DESC, d.nome ASC
    `;

    if (trimmed) {
      const like = `%${trimmed}%`;
      return db.prepare(sql).all(like, like, like, like, like, like);
    }
    return db.prepare(sql).all();
  }

  /**
   * Trova una destinazione per slug.
   * @param {import('node:sqlite').DatabaseSync} db
   * @param {string} slug
   */
  static findBySlug(db, slug) {
    return db.prepare(`
      SELECT
        d.*,
        ROUND(SUM(p.valore * c.peso) / SUM(c.peso), 2) AS punteggio_medio
      FROM destinazioni d
      JOIN punteggi p ON p.destinazione_id = d.id
      JOIN criteri c ON c.id = p.criterio_id
      WHERE d.slug = ?
      GROUP BY d.id
    `).get(slug) || null;
  }

  /**
   * Restituisce i collegamenti aeroportuali per una destinazione.
   * @param {import('node:sqlite').DatabaseSync} db
   * @param {number} destinazioneId
   * @param {string} [aeroportoPartenza]
   */
  static getCollegamenti(db, destinazioneId, aeroportoPartenza) {
    if (aeroportoPartenza) {
      return db.prepare(`
        SELECT * FROM collegamenti_aeroporti
        WHERE destinazione_id = ? AND aeroporto_partenza = ?
      `).get(destinazioneId, aeroportoPartenza) || null;
    }
    return db.prepare(`
      SELECT * FROM collegamenti_aeroporti
      WHERE destinazione_id = ?
      ORDER BY tempo_totale_min ASC
    `).all(destinazioneId);
  }
}
