import { Destinazione } from '../models/Destinazione.js';
import { Spiaggia } from '../models/Spiaggia.js';
import { AEROPORTI_PARTENZA } from '../../data/seed.js';

export function elencaDestinazioni(req, res) {
  const db = req.app.locals.db;
  const query = typeof req.query.q === 'string' ? req.query.q : '';
  const destinazioni = Destinazione.findAll(db, query);
  const tutteDestinazioni = query ? Destinazione.findAll(db) : destinazioni;
  const spiaggeCorrispondenti = query.trim() ? Spiaggia.search(db, { q: query }) : [];
  const totaleSpiagge = Spiaggia.countAll(db);

  res.render('home', {
    title: 'BeachMatch · Confronta spiagge e destinazioni di mare',
    destinazioni,
    tutteDestinazioni,
    spiaggeCorrispondenti,
    totaleSpiagge,
    aeroporti: AEROPORTI_PARTENZA,
    query,
    activeNav: 'home'
  });
}
