import { Router } from 'express';
import { elencaDestinazioni } from '../controllers/homeController.js';
import { mostraDestinazione } from '../controllers/destinazioneController.js';
import { cercaSpiagge } from '../controllers/spiaggiaController.js';
import { confronta } from '../controllers/confrontoController.js';
import { registraClick } from '../controllers/clickController.js';
import { iscriviNewsletter } from '../controllers/newsletterController.js';
import { mostraMetodo, mostraPrivacy } from '../controllers/infoController.js';

const router = Router();

router.get('/', elencaDestinazioni);
router.get('/destinazioni/:slug', mostraDestinazione);
router.get('/spiagge', cercaSpiagge);
router.get('/confronta', confronta);
router.get('/click/:slug/:partner', registraClick);
router.post('/newsletter', iscriviNewsletter);
router.get('/metodo', mostraMetodo);
router.get('/privacy', mostraPrivacy);

export default router;
