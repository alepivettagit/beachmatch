import { Criterio } from '../models/Criterio.js';

export function mostraMetodo(req, res) {
  const db = req.app.locals.db;
  const criteri = Criterio.findAll(db);
  res.render('metodo', {
    title: 'Metodo di punteggio · BeachMatch',
    criteri,
    activeNav: 'metodo'
  });
}

export function mostraPrivacy(req, res) {
  res.render('privacy', {
    title: 'Privacy e affiliazioni · BeachMatch',
    activeNav: 'privacy'
  });
}
