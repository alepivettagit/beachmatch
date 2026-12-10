import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import router from './routes/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Crea e configura l'istanza Express collegata al database MVC.
 * @param {import('node:sqlite').DatabaseSync} db
 */
export function createApp(db) {
  const app = express();
  app.locals.db = db;

  app.set('view engine', 'ejs');
  app.set('views', path.join(__dirname, 'views'));

  app.use(express.urlencoded({ extended: false }));
  app.use(express.json());
  app.use(express.static(path.join(__dirname, '../public')));

  app.use((req, res, next) => {
    res.locals.newsletterStatus = req.query.newsletter || null;
    res.locals.newsletterMsg = req.query.msg || '';
    res.locals.currentPath = req.path;
    next();
  });

  app.use('/', router);

  app.use((req, res) => {
    res.status(404).render('error', {
      title: 'Pagina non trovata · BeachMatch',
      status: 404,
      message: 'La pagina richiesta non esiste.',
      activeNav: ''
    });
  });

  return app;
}
