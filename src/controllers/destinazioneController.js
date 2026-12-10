import { Destinazione } from '../models/Destinazione.js';
import { Spiaggia } from '../models/Spiaggia.js';
import { Punteggio } from '../models/Punteggio.js';

export function mostraDestinazione(req, res) {
  const db = req.app.locals.db;
  const destinazione = Destinazione.findBySlug(db, req.params.slug);

  if (!destinazione) {
    return res.status(404).render('error', {
      title: 'Destinazione non trovata · BeachMatch',
      status: 404,
      message: 'La destinazione richiesta non è presente nel catalogo MVP.',
      activeNav: ''
    });
  }

  const spiagge = Spiaggia.findByDestinazione(db, destinazione.id);
  const punteggi = Punteggio.findByDestinazione(db, destinazione.id);
  const collegamenti = Destinazione.getCollegamenti(db, destinazione.id);
  const altreDestinazioni = Destinazione.findAll(db).filter((d) => d.slug !== destinazione.slug);

  res.render('destinazione', {
    title: `${destinazione.nome} (${destinazione.paese}) · BeachMatch`,
    destinazione,
    spiagge,
    punteggi,
    collegamenti,
    altreDestinazioni,
    activeNav: 'destinazioni'
  });
}
