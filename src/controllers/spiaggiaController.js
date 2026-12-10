import { Spiaggia } from '../models/Spiaggia.js';

export function cercaSpiagge(req, res) {
  const db = req.app.locals.db;
  const q = typeof req.query.q === 'string' ? req.query.q : '';
  const paese = typeof req.query.paese === 'string' ? req.query.paese : '';
  const fondale = typeof req.query.fondale === 'string' ? req.query.fondale : '';

  const spiagge = Spiaggia.search(db, { q, paese, fondale });
  const paesi = Spiaggia.getPaesiDisponibili(db);
  const totaleCatalogo = Spiaggia.countAll(db);

  res.render('spiagge', {
    title: 'Cerca spiagge · BeachMatch',
    spiagge,
    paesi,
    totaleCatalogo,
    q,
    paese,
    fondale,
    activeNav: 'spiagge'
  });
}
