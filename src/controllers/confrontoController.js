import { Destinazione } from '../models/Destinazione.js';
import { Spiaggia } from '../models/Spiaggia.js';
import { Punteggio } from '../models/Punteggio.js';
import { VerdettoService } from '../models/VerdettoService.js';
import { AEROPORTI_PARTENZA } from '../../data/seed.js';

export function confronta(req, res) {
  const db = req.app.locals.db;
  const tutteDestinazioni = Destinazione.findAll(db);

  const slugA = typeof req.query.a === 'string' && req.query.a ? req.query.a : 'zante';
  const slugB = typeof req.query.b === 'string' && req.query.b ? req.query.b : 'nerja';
  const da = typeof req.query.da === 'string' && AEROPORTI_PARTENZA.some((ap) => ap.codice === req.query.da)
    ? req.query.da
    : 'VCE';

  const destA = Destinazione.findBySlug(db, slugA) || tutteDestinazioni[0];
  let destB = Destinazione.findBySlug(db, slugB) || tutteDestinazioni[1];
  if (destA && destB && destA.id === destB.id && tutteDestinazioni.length > 1) {
    destB = tutteDestinazioni.find((d) => d.id !== destA.id);
  }

  const punteggiA = Punteggio.findByDestinazione(db, destA.id);
  const punteggiB = Punteggio.findByDestinazione(db, destB.id);
  const spiaggeA = Spiaggia.findByDestinazione(db, destA.id);
  const spiaggeB = Spiaggia.findByDestinazione(db, destB.id);
  const collegamentoA = Destinazione.getCollegamenti(db, destA.id, da);
  const collegamentoB = Destinazione.getCollegamenti(db, destB.id, da);

  const aeroportoSelezionato = AEROPORTI_PARTENZA.find((ap) => ap.codice === da) || AEROPORTI_PARTENZA[0];

  const verdetto = VerdettoService.generaConfronto({
    destA,
    destB,
    punteggiA,
    punteggiB,
    collegamentoA,
    collegamentoB,
    aeroportoPartenza: aeroportoSelezionato.nome
  });

  res.render('confronta', {
    title: `${destA.nome} vs ${destB.nome} · Confronto BeachMatch`,
    tutteDestinazioni,
    aeroporti: AEROPORTI_PARTENZA,
    aeroportoSelezionato,
    da,
    destA,
    destB,
    spiaggeA,
    spiaggeB,
    collegamentoA,
    collegamentoB,
    verdetto,
    activeNav: 'confronta'
  });
}
