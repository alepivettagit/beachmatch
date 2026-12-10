import { Destinazione } from '../models/Destinazione.js';
import { ClickAffiliato } from '../models/ClickAffiliato.js';

export function registraClick(req, res) {
  const db = req.app.locals.db;
  const { slug, partner } = req.params;
  const contesto = typeof req.query.contesto === 'string' ? req.query.contesto : 'scheda';
  const da = typeof req.query.da === 'string' ? req.query.da : '';

  const destinazione = Destinazione.findBySlug(db, slug);
  if (!destinazione || !ClickAffiliato.isPartnerValido(partner)) {
    return res.status(404).render('error', {
      title: 'Link non valido · BeachMatch',
      status: 404,
      message: 'Partner o destinazione non riconosciuti.',
      activeNav: ''
    });
  }

  const { url } = ClickAffiliato.registra(db, {
    destinazione,
    partner,
    contesto,
    da
  });

  return res.redirect(302, url);
}
