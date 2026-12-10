const PARTNER_BUILDERS = {
  voli: (dest, da) => {
    const query = encodeURIComponent(`voli ${da || 'Italia'} ${dest.nome}`);
    return `https://www.skyscanner.it/trasporti/voli-da/${encodeURIComponent((da || 'it').toLowerCase())}/?q=${query}`;
  },
  alloggi: (dest) => {
    const query = encodeURIComponent(`${dest.nome} ${dest.paese}`);
    return `https://www.booking.com/searchresults.html?ss=${query}`;
  },
  escursioni: (dest) => {
    const query = encodeURIComponent(`${dest.nome}`);
    return `https://www.getyourguide.it/s/?q=${query}`;
  },
  noleggio: (dest) => {
    const query = encodeURIComponent(`${dest.aeroporto_locale}`);
    return `https://www.discovercars.com/?q=${query}`;
  }
};

export class ClickAffiliato {
  static isPartnerValido(partner) {
    return Object.hasOwn(PARTNER_BUILDERS, partner);
  }

  /**
   * Registra il click verso il partner e restituisce l'URL di destinazione.
   * @param {import('node:sqlite').DatabaseSync} db
   * @param {{ destinazione: object, partner: string, contesto?: string, da?: string }} params
   */
  static registra(db, { destinazione, partner, contesto = 'scheda', da = '' }) {
    if (!this.isPartnerValido(partner)) {
      throw new Error(`Partner non supportato: ${partner}`);
    }

    const res = db.prepare(`
      INSERT INTO click_affiliati (destinazione_id, partner, contesto)
      VALUES (?, ?, ?)
    `).run(destinazione.id, partner, contesto);

    const url = PARTNER_BUILDERS[partner](destinazione, da);
    return {
      clickId: Number(res.lastInsertRowid),
      url
    };
  }

  static countAll(db) {
    return db.prepare('SELECT COUNT(*) AS count FROM click_affiliati').get().count;
  }
}
