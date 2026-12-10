# BeachMatch

**Sito live:** https://beachmatch-95edc.web.app

**BeachMatch** è un'applicazione web in architettura **MVC** (Node.js, Express, EJS, SQLite) per confrontare destinazioni di mare e spiagge mediterranee fianco a fianco in base a 6 criteri pesati e all'aeroporto italiano di partenza.

## Funzionalità principali
- **Comparatore fianco a fianco (`/confronta`)**: confronto tra due destinazioni su *Qualità del mare, Spiagge e fondale, Tranquillità, Servizi e lidi, Comodità e alloggi, Accessibilità*, con grafico radar SVG, verdetto sintetico automatico, raggiungibilità dall'aeroporto di partenza, export CSV e stampa PDF.
- **Catalogo & Ricerca Spiagge (`/spiagge`)**: **20 destinazioni** mediterranee e **90 spiagge famose** ricercabili per nome, parola chiave, paese e tipo di fondale.
- **Schede Destinazione (`/destinazioni/:slug`)**: dettagli sulle spiagge principali, punteggi con fonte e data di revisione, collegamenti aerei e link ai partner.
- **Trasparenza (`/metodo`, `/privacy`)**: pesi dichiarati dei criteri, informativa affiliazioni e iscrizione newsletter.

## Avvio in locale
```bash
npm install
npm run seed
npm start
```
Apri `http://localhost:3000`.

### Test automatici
```bash
npm test
```

## Note di sicurezza
Le configurazioni locali di Firebase (`.firebaserc`, `.firebase/`), eventuali variabili d'ambiente (`.env*`), credenziali e il database SQLite locale (`data/*.db`) sono esclusi dal repository tramite `.gitignore`.
