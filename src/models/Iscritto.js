const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export class Iscritto {
  /**
   * Valida e registra un nuovo iscritto alla newsletter.
   * @param {import('node:sqlite').DatabaseSync} db
   * @param {{ email: string, consenso: boolean }} payload
   */
  static registra(db, { email, consenso }) {
    const cleanEmail = String(email || '').trim().toLowerCase();
    if (!EMAIL_REGEX.test(cleanEmail)) {
      return { ok: false, error: 'Inserisci un indirizzo email valido.' };
    }
    if (!consenso) {
      return { ok: false, error: 'È necessario accettare il consenso privacy per iscriversi.' };
    }

    const existing = db.prepare('SELECT id FROM iscritti WHERE email = ?').get(cleanEmail);
    if (existing) {
      return { ok: true, alreadySubscribed: true, message: 'Sei già iscritto alla newsletter stagionale di BeachMatch.' };
    }

    db.prepare('INSERT INTO iscritti (email, consenso) VALUES (?, 1)').run(cleanEmail);
    return { ok: true, alreadySubscribed: false, message: 'Iscrizione confermata! Riceverai i confronti stagionali di BeachMatch.' };
  }

  static countAll(db) {
    return db.prepare('SELECT COUNT(*) AS count FROM iscritti').get().count;
  }
}
