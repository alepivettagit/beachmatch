import { Iscritto } from '../models/Iscritto.js';

export function iscriviNewsletter(req, res) {
  const db = req.app.locals.db;
  const email = req.body?.email || '';
  const consenso = req.body?.consenso === 'on' || req.body?.consenso === 'true' || req.body?.consenso === true;

  const result = Iscritto.registra(db, { email, consenso });

  if (req.headers.accept && req.headers.accept.includes('application/json')) {
    return res.status(result.ok ? 200 : 400).json(result);
  }

  const backUrl = req.get('referer') || '/';
  const separator = backUrl.includes('?') ? '&' : '?';
  const statusParam = result.ok ? 'newsletter=ok' : `newsletter=err&msg=${encodeURIComponent(result.error)}`;
  return res.redirect(302, `${backUrl.split('#')[0]}${separator}${statusParam}#newsletter`);
}
