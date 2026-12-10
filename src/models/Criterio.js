export class Criterio {
  /**
   * Restituisce tutti i criteri di valutazione ordinati per peso decrescente.
   * @param {import('node:sqlite').DatabaseSync} db
   */
  static findAll(db) {
    return db.prepare(`
      SELECT * FROM criteri
      ORDER BY peso DESC, id ASC
    `).all();
  }
}
