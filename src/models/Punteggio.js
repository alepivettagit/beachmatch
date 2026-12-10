export class Punteggio {
  /**
   * Restituisce i punteggi di una destinazione uniti ai relativi criteri.
   * @param {import('node:sqlite').DatabaseSync} db
   * @param {number} destinazioneId
   */
  static findByDestinazione(db, destinazioneId) {
    return db.prepare(`
      SELECT
        c.id AS criterio_id,
        c.codice,
        c.nome AS criterio_nome,
        c.descrizione AS criterio_descrizione,
        c.peso,
        p.valore,
        p.fonte,
        p.data_revisione
      FROM criteri c
      JOIN punteggi p ON p.criterio_id = c.id
      WHERE p.destinazione_id = ?
      ORDER BY c.peso DESC, c.id ASC
    `).all(destinazioneId);
  }
}
