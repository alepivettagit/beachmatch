import { pathToFileURL } from 'node:url';
import { getDb, closeDb } from '../src/config/database.js';

export const AEROPORTI_PARTENZA = [
  { codice: 'VCE', nome: 'Venezia (Marco Polo)' },
  { codice: 'MXP', nome: 'Milano (Malpensa / Bergamo)' },
  { codice: 'BLQ', nome: 'Bologna (Marconi)' },
  { codice: 'FCO', nome: 'Roma (Fiumicino)' },
  { codice: 'VRN', nome: 'Verona (Catullo)' },
  { codice: 'NAP', nome: 'Napoli (Capodichino)' }
];

const CRITERI = [
  {
    codice: 'mare',
    nome: 'Qualità del mare',
    descrizione: 'Limpidezza dell’acqua, colori, temperatura estiva e assenza di correnti critiche.',
    peso: 0.25
  },
  {
    codice: 'sabbia',
    nome: 'Spiagge e fondale',
    descrizione: 'Varietà di calette e litorali, qualità di sabbia o ciottoli, profondità del fondale.',
    peso: 0.20
  },
  {
    codice: 'affollamento',
    nome: 'Tranquillità',
    descrizione: 'Vivibilità in alta stagione, spazi liberi e facilità di trovare angoli meno affollati.',
    peso: 0.15
  },
  {
    codice: 'servizi',
    nome: 'Servizi e lidi',
    descrizione: 'Presenza di stabilimenti, docce, ristoranti vista mare, noleggio ombrelloni e barche.',
    peso: 0.15
  },
  {
    codice: 'comodita',
    nome: 'Comodità e alloggi',
    descrizione: 'Vicinanza tra alloggi e spiagge, parcheggi, qualità media dell’offerta ricettiva.',
    peso: 0.15
  },
  {
    codice: 'accessibilita',
    nome: 'Accessibilità',
    descrizione: 'Facilità di arrivo dall’aeroporto, tempi di transfer e collegamenti locali.',
    peso: 0.10
  }
];

const DESTINAZIONI = [
  {
    slug: 'zante',
    nome: 'Zante (Zacinto)',
    paese: 'Grecia',
    regione: 'Isole Ionie',
    descrizione: 'Isola ionica celebre per acque turchesi spettacolari, falesie bianche e calette raggiungibili in barca, alternata a lunghe spiagge sabbiose a sud.',
    aeroporto_locale: 'ZTH - Zakynthos',
    stagione_migliore: 'Giugno – Settembre',
    budget_medio_giorno: 95,
    tag_ideale: 'Coppie e gruppi di amici',
    accent_color: '#0E7490',
    punteggi: { mare: 9.4, sabbia: 8.5, affollamento: 6.2, servizi: 8.0, comodita: 7.5, accessibilita: 8.6 },
    spiagge: [
      { nome: 'Spiaggia del Relitto (Navagio)', tipo_fondale: 'Ciottoli bianchi e acqua profonda', servizi: 'Nessuno (solo escursioni in barca)', descrizione: 'Iconica baia incastonata tra alte falesie calcaree, dal colore azzurro lattiginoso.' },
      { nome: 'Gerakas', tipo_fondale: 'Sabbia dorata e fondale basso', servizi: 'Parcheggio, area protetta tartarughe', descrizione: 'Ampia spiaggia naturale nel Parco Marino, ideale per chi cerca tranquillità e acqua calda.' },
      { nome: 'Porto Limnionas', tipo_fondale: 'Roccia piatta e acqua subito profonda', servizi: 'Taverna panoramica, lettini su terrazze', descrizione: 'Fiordo roccioso sulla costa ovest con acqua cristallina perfetta per snorkeling.' },
      { nome: 'Banana Beach', tipo_fondale: 'Sabbia fine e fondale dolce', servizi: 'Lidi attrezzati, sport acquatici, bar', descrizione: 'Lunga distesa sabbiosa nella penisola di Vassilikos, comoda e ben servita.' }
    ],
    collegamenti: {
      VCE: [1, 165, 'Volo diretto stagionale 2h15 + 20 min taxi'],
      MXP: [1, 175, 'Volo diretto stagionale 2h25 + 20 min taxi'],
      BLQ: [1, 160, 'Volo diretto stagionale 2h05 + 20 min taxi'],
      FCO: [1, 140, 'Volo diretto estivo 1h45 + 20 min taxi'],
      VRN: [1, 170, 'Volo diretto charter/low-cost + 20 min taxi'],
      NAP: [1, 130, 'Volo diretto stagionale 1h35 + 20 min taxi']
    }
  },
  {
    slug: 'nerja',
    nome: 'Nerja',
    paese: 'Spagna',
    regione: 'Andalusia (Costa del Sol)',
    descrizione: 'Borgo bianco affacciato sul Mediterraneo a est di Malaga, con calette riparate sotto le scogliere di Maro, centro vivace e ottimo rapporto qualità-prezzo.',
    aeroporto_locale: 'AGP - Malaga',
    stagione_migliore: 'Maggio – Ottobre',
    budget_medio_giorno: 85,
    tag_ideale: 'Coppie e famiglie',
    accent_color: '#D95D39',
    punteggi: { mare: 8.1, sabbia: 8.2, affollamento: 7.4, servizi: 8.8, comodita: 9.0, accessibilita: 8.7 },
    spiagge: [
      { nome: 'Playa de Burriana', tipo_fondale: 'Sabbia scura fine e ciottoli misti', servizi: 'Chiringuitos, docce, kayak, ombrelloni', descrizione: 'La spiaggia più ampia e servita di Nerja, ottima per famiglie e sport acquatici.' },
      { nome: 'Playa de Maro', tipo_fondale: 'Sabbia mista a ciottoli, acqua limpida', servizi: 'Noleggio kayak, piccolo chiosco', descrizione: 'Caletta naturale immersa tra scogliere e cascate d’acqua dolce nel parco naturale.' },
      { nome: 'Playa de Calahonda', tipo_fondale: 'Sabbia e ghiaia fine', servizi: 'Lettini, bar, accesso dal Balcón de Europa', descrizione: 'Piccola baia pittoresca proprio sotto il centro storico, molto fotogenica.' },
      { nome: 'El Playazo', tipo_fondale: 'Sabbia scura e fondale regolare', servizi: 'Ampio parcheggio, chiringuitos tranquilli', descrizione: 'Litorale lungo e poco affollato a ovest del paese, ideale per camminate al tramonto.' }
    ],
    collegamenti: {
      VCE: [1, 225, 'Volo diretto su Malaga 2h45 + 50 min auto/bus'],
      MXP: [1, 215, 'Volo diretto frequente su Malaga 2h35 + 50 min auto'],
      BLQ: [1, 215, 'Volo diretto su Malaga 2h35 + 50 min auto'],
      FCO: [1, 205, 'Volo diretto su Malaga 2h25 + 50 min auto'],
      VRN: [0, 320, '1 scalo su Malaga + 50 min auto'],
      NAP: [1, 220, 'Volo diretto stagionale su Malaga + 50 min auto']
    }
  },
  {
    slug: 'minorca',
    nome: 'Minorca',
    paese: 'Spagna',
    regione: 'Isole Baleari',
    descrizione: 'Riserva della Biosfera UNESCO: cale di sabbia bianca circondate da pinete a sud e spiagge rosse selvagge a nord, con ritmi rilassati e mare caraibico.',
    aeroporto_locale: 'MAH - Mahón',
    stagione_migliore: 'Giugno – Settembre',
    budget_medio_giorno: 120,
    tag_ideale: 'Famiglie e amanti della natura',
    accent_color: '#1F8A70',
    punteggi: { mare: 9.3, sabbia: 9.2, affollamento: 7.3, servizi: 7.8, comodita: 8.2, accessibilita: 8.5 },
    spiagge: [
      { nome: 'Cala Macarella', tipo_fondale: 'Sabbia bianca finissima e fondale basso', servizi: 'Bus navetta estivo, piccolo bar', descrizione: 'Cartolina naturale a ferro di cavallo con acqua trasparente e pini fino alla riva.' },
      { nome: 'Cala Mitjana', tipo_fondale: 'Sabbia chiara e acqua calma', servizi: 'Parcheggio a 15 min a piedi, area picnic', descrizione: 'Baia protetta dai venti, molto amata per nuotare in acque calme.' },
      { nome: 'Son Bou', tipo_fondale: 'Sabbia dorata e fondale graduale', servizi: 'Lidi, passerelle, ristoranti, bagnini', descrizione: 'La spiaggia più lunga dell’isola (2,5 km), comoda con bambini e passeggini.' },
      { nome: 'Cala Pregonda', tipo_fondale: 'Sabbia rossastra e scogli', servizi: 'Nessuno (sentiero 25 min)', descrizione: 'Paesaggio lunare sulla costa nord, quasi mai affollata e ottima per snorkeling.' }
    ],
    collegamenti: {
      VCE: [1, 145, 'Volo diretto estivo 1h50 + 25 min auto'],
      MXP: [1, 135, 'Volo diretto frequente 1h40 + 25 min auto'],
      BLQ: [1, 140, 'Volo diretto estivo 1h45 + 25 min auto'],
      FCO: [1, 130, 'Volo diretto 1h35 + 25 min auto'],
      VRN: [1, 145, 'Volo diretto estivo 1h50 + 25 min auto'],
      NAP: [1, 155, 'Volo diretto estivo 2h00 + 25 min auto']
    }
  },
  {
    slug: 'cefalonia',
    nome: 'Cefalonia',
    paese: 'Grecia',
    regione: 'Isole Ionie',
    descrizione: 'Più ampia e meno caotica di Zante, offre montagne verdi a picco sul mare, spiagge scenografiche di ciottoli bianchi e villaggi autentici come Fiskardo e Assos.',
    aeroporto_locale: 'EFL - Argostoli',
    stagione_migliore: 'Giugno – Settembre',
    budget_medio_giorno: 90,
    tag_ideale: 'Coppie e viaggiatori on the road',
    accent_color: '#2B6CB0',
    punteggi: { mare: 9.2, sabbia: 8.0, affollamento: 8.3, servizi: 7.4, comodita: 7.2, accessibilita: 7.4 },
    spiagge: [
      { nome: 'Myrtos Beach', tipo_fondale: 'Ciottoli bianchi e acqua profonda', servizi: 'Bar estivo, parcheggio lungo la discesa', descrizione: 'Una delle spiagge più spettacolari del Mediterraneo per contrasto di colori.' },
      { nome: 'Antisamos', tipo_fondale: 'Ciottoli levigati e acqua smeraldo', servizi: 'Lidi ben organizzati, ristorante, docce', descrizione: 'Circondata da boschi verdi, comodissima in auto e ideale per giornate intere.' },
      { nome: 'Petani Beach', tipo_fondale: 'Sabbia grossa e ciottoli chiari', servizi: 'Taverne, lettini, parcheggio', descrizione: 'Alternativa più tranquilla a Myrtos nella penisola di Paliki, splendida al tramonto.' },
      { nome: 'Skala Beach', tipo_fondale: 'Sabbia mista a ghiaia fine', servizi: 'Lidi, sport acquatici, paese vicino', descrizione: 'Lunga spiaggia a sud con facile accesso e acque riparate.' }
    ],
    collegamenti: {
      VCE: [1, 170, 'Volo diretto estivo 2h10 + 30 min auto'],
      MXP: [1, 180, 'Volo diretto stagionale 2h20 + 30 min auto'],
      BLQ: [1, 165, 'Volo diretto stagionale 2h05 + 30 min auto'],
      FCO: [1, 145, 'Volo diretto estivo 1h45 + 30 min auto'],
      VRN: [0, 310, 'Scalo su Atene o traghetto da Zante'],
      NAP: [1, 135, 'Volo diretto estivo 1h35 + 30 min auto']
    }
  },
  {
    slug: 'villasimius',
    nome: 'Villasimius',
    paese: 'Italia',
    regione: 'Sardegna sud-orientale',
    descrizione: 'Area Marina Protetta di Capo Carbonara: sabbia granitica chiarissima, lagune con fenicotteri e acque trasparenti tra le migliori d’Italia.',
    aeroporto_locale: 'CAG - Cagliari Elmas',
    stagione_migliore: 'Giugno – Settembre',
    budget_medio_giorno: 135,
    tag_ideale: 'Famiglie e coppie',
    accent_color: '#0D9488',
    punteggi: { mare: 9.5, sabbia: 9.4, affollamento: 5.9, servizi: 8.6, comodita: 8.4, accessibilita: 8.8 },
    spiagge: [
      { nome: 'Porto Giunco', tipo_fondale: 'Sabbia bianca fine e fondale bassissimo', servizi: 'Lidi, noleggio sup, passerelle, parcheggio', descrizione: 'Lingua di sabbia tra il mare e lo stagno dei fenicotteri, acqua cristallina.' },
      { nome: 'Punta Molentis', tipo_fondale: 'Sabbia chiara e granito rosa', servizi: 'Accesso contingentato, chiosco, lettini', descrizione: 'Cala a doppio affaccio sul mare di straordinaria bellezza (prenotazione consigliata).' },
      { nome: 'Spiaggia di Simius', tipo_fondale: 'Sabbia chiara e fondale dolce', servizi: 'Numerosi lidi, ristoranti, centro paese vicino', descrizione: 'Ampia spiaggia urbana comoda anche senza spostarsi in auto.' },
      { nome: 'Campus', tipo_fondale: 'Sabbia dorata e acqua trasparente', servizi: 'Parcheggio, bar, noleggio ombrelloni', descrizione: 'Più tranquilla rispetto a Porto Giunco, molto apprezzata dalle famiglie.' }
    ],
    collegamenti: {
      VCE: [1, 155, 'Volo diretto su Cagliari 1h35 + 55 min auto'],
      MXP: [1, 145, 'Volo diretto frequente su Cagliari 1h25 + 55 min auto'],
      BLQ: [1, 140, 'Volo diretto su Cagliari 1h20 + 55 min auto'],
      FCO: [1, 125, 'Volo diretto su Cagliari 1h05 + 55 min auto'],
      VRN: [1, 150, 'Volo diretto su Cagliari 1h30 + 55 min auto'],
      NAP: [1, 130, 'Volo diretto su Cagliari 1h10 + 55 min auto']
    }
  },
  {
    slug: 'san-vito-lo-capo',
    nome: 'San Vito Lo Capo',
    paese: 'Italia',
    regione: 'Sicilia occidentale',
    descrizione: 'Baia caraibica ai piedi del Monte Monaco, porta d’accesso alla Riserva dello Zingaro, famosa per cucina locale, sabbia bianchissima e mare calmo.',
    aeroporto_locale: 'TPS - Trapani / PMO - Palermo',
    stagione_migliore: 'Maggio – Ottobre',
    budget_medio_giorno: 95,
    tag_ideale: 'Famiglie e amanti della buona cucina',
    accent_color: '#E07A5F',
    punteggi: { mare: 9.0, sabbia: 9.1, affollamento: 5.5, servizi: 8.7, comodita: 8.8, accessibilita: 8.2 },
    spiagge: [
      { nome: 'Spiaggia di San Vito', tipo_fondale: 'Sabbia bianca fine e fondale basso', servizi: 'Lidi, docce, ristoranti sul lungomare', descrizione: 'Tre chilometri di sabbia chiara proprio davanti al paese, perfetta per bambini.' },
      { nome: 'Cala Tonnarella dell’Uzzo', tipo_fondale: 'Ciottoli bianchi e acqua turchese', servizi: 'Nessuno (Riserva dello Zingaro)', descrizione: 'La prima caletta della riserva, facilmente raggiungibile con sentiero panoramico.' },
      { nome: 'Baia Santa Margherita', tipo_fondale: 'Sabbia e scogli piatti', servizi: 'Trenino gratuito estivo, piccolo bar', descrizione: 'Litorale ampio e molto meno affollato del centro, con tramonti spettacolari.' },
      { nome: 'Macari (Bue Marino)', tipo_fondale: 'Ciottoli e calette rocciose', servizi: 'Parcheggio libero, chiosco estivo', descrizione: 'Piccola baia premiata per sostenibilità e paesaggio naturale.' }
    ],
    collegamenti: {
      VCE: [1, 165, 'Volo su Palermo/Trapani 1h40 + 60 min auto'],
      MXP: [1, 160, 'Volo su Palermo/Trapani 1h35 + 60 min auto'],
      BLQ: [1, 155, 'Volo su Palermo/Trapani 1h30 + 60 min auto'],
      FCO: [1, 130, 'Volo su Palermo 1h05 + 60 min auto'],
      VRN: [1, 165, 'Volo su Palermo 1h40 + 60 min auto'],
      NAP: [1, 125, 'Volo su Palermo 1h00 + 60 min auto']
    }
  },
  {
    slug: 'hvar',
    nome: 'Hvar',
    paese: 'Croazia',
    regione: 'Dalmazia centrale',
    descrizione: 'L’isola più soleggiata dell’Adriatico, tra calette di ciottoli bianchi, isole Pakleni raggiungibili in taxi-boat, borghi veneziani e vita serale curata.',
    aeroporto_locale: 'SPU - Spalato + catamarano',
    stagione_migliore: 'Giugno – Settembre',
    budget_medio_giorno: 115,
    tag_ideale: 'Coppie e gruppi di amici',
    accent_color: '#2563EB',
    punteggi: { mare: 8.9, sabbia: 7.0, affollamento: 6.8, servizi: 8.5, comodita: 7.8, accessibilita: 7.1 },
    spiagge: [
      { nome: 'Dubovica', tipo_fondale: 'Ciottoli bianchi e acqua limpidissima', servizi: 'Bar sulla spiaggia, parcheggio sulla statale', descrizione: 'Cala protetta con antica casa in pietra e fondale ideale per nuotare.' },
      { nome: 'Palmižana (Isole Pakleni)', tipo_fondale: 'Roccia, ciottoli e piccola baia sabbiosa', servizi: 'Ristoranti, taxi-boat ogni 30 min', descrizione: 'Arcipelago verde davanti a Hvar, acqua trasparente e atmosfera rilassata.' },
      { nome: 'Pokonji Dol', tipo_fondale: 'Ciottoli fini e fondale graduale', servizi: 'Lettini, ristoranti, pedalò', descrizione: 'La baia più grande vicino al centro di Hvar, raggiungibile anche a piedi.' },
      { nome: 'Zaraće', tipo_fondale: 'Ciottoli chiari tra due scogliere', servizi: 'Due taverne, parcheggio limitato', descrizione: 'Doppia baia scenografica a 15 minuti di auto dal capoluogo.' }
    ],
    collegamenti: {
      VCE: [1, 210, 'Volo su Spalato 1h15 + 60 min catamarano'],
      MXP: [1, 215, 'Volo su Spalato 1h20 + 60 min catamarano'],
      BLQ: [0, 290, 'Auto/traghetto o volo con scalo + catamarano'],
      FCO: [1, 200, 'Volo su Spalato 1h05 + 60 min catamarano'],
      VRN: [0, 300, 'Auto fino a Spalato/Ancona o scalo su Spalato'],
      NAP: [1, 195, 'Volo estivo su Spalato 1h00 + 60 min catamarano']
    }
  },
  {
    slug: 'lagos-algarve',
    nome: 'Lagos (Algarve)',
    paese: 'Portogallo',
    regione: 'Algarve occidentale',
    descrizione: 'Falesie dorate scolpite dall’Atlantico, grotte marine spettacolari e lunghe spiagge sabbiose, con acqua più fresca rispetto al Mediterraneo.',
    aeroporto_locale: 'FAO - Faro',
    stagione_migliore: 'Giugno – Settembre',
    budget_medio_giorno: 90,
    tag_ideale: 'Coppie e viaggiatori attivi',
    accent_color: '#C2410C',
    punteggi: { mare: 7.9, sabbia: 9.0, affollamento: 7.6, servizi: 8.3, comodita: 8.6, accessibilita: 7.5 },
    spiagge: [
      { nome: 'Praia Dona Ana', tipo_fondale: 'Sabbia dorata tra faraglioni ocra', servizi: 'Lettini, ristorante, scalinata di accesso', descrizione: 'Spiaggia iconica riparata dal vento, molto fotogenica.' },
      { nome: 'Praia do Camilo', tipo_fondale: 'Sabbia fine e calette collegate da tunnel', servizi: 'Ristorante panoramico in cima alla scogliera', descrizione: 'Raggiungibile da una celebre scalinata in legno con vista sull’oceano.' },
      { nome: 'Meia Praia', tipo_fondale: 'Sabbia chiara per oltre 4 km', servizi: 'Beach bar, scuole surf, ampio parcheggio', descrizione: 'Spazio infinito anche in agosto, ideale per lunghe camminate.' },
      { nome: 'Ponta da Piedade (calette)', tipo_fondale: 'Grotte marine e piccole spiagge isolate', servizi: 'Tour in kayak e barca dal porto', descrizione: 'Complesso di archi naturali e grotte tra i più belli d’Europa.' }
    ],
    collegamenti: {
      VCE: [0, 330, 'Volo con scalo su Faro/Lisbona + 60 min auto'],
      MXP: [1, 240, 'Volo diretto su Faro 2h50 + 60 min auto'],
      BLQ: [0, 320, 'Volo con scalo su Faro + 60 min auto'],
      FCO: [1, 245, 'Volo diretto stagionale su Faro + 60 min auto'],
      VRN: [0, 350, 'Volo con scalo su Faro + 60 min auto'],
      NAP: [0, 340, 'Volo con scalo su Faro/Lisbona + 60 min auto']
    }
  },
  {
    slug: 'salento-otranto',
    nome: 'Otranto & Salento',
    paese: 'Italia',
    regione: 'Puglia',
    descrizione: 'Mix vincente di acque turchesi adriatiche, pinete fresche, centro storico elegante e ottima gastronomia, con spiagge sabbiose a nord e scogliere a sud.',
    aeroporto_locale: 'BDS - Brindisi',
    stagione_migliore: 'Giugno – Settembre',
    budget_medio_giorno: 100,
    tag_ideale: 'Famiglie, coppie e amici',
    accent_color: '#0F766E',
    punteggi: { mare: 8.8, sabbia: 8.6, affollamento: 6.0, servizi: 8.9, comodita: 8.5, accessibilita: 8.9 },
    spiagge: [
      { nome: 'Baia dei Turchi', tipo_fondale: 'Sabbia chiara circondata da pineta', servizi: 'Lidi, navette dai parcheggi, bar', descrizione: 'Oasi naturale protetta a pochi minuti da Otranto con mare limpido.' },
      { nome: 'Alimini', tipo_fondale: 'Sabbia fine e dune', servizi: 'Lidi attrezzati, scuole vela, parcheggi', descrizione: 'Lunga fascia sabbiosa adatta a tutte le esigenze, tra pineta e laghi.' },
      { nome: 'Porto Badisco', tipo_fondale: 'Insenatura rocciosa e piccola spiaggetta', servizi: 'Bar storici, noleggio lettini su pedane', descrizione: 'Fiordo raccolto e riparato dai venti di scirocco, perfetto per nuotare.' },
      { nome: 'Torre dell’Orso', tipo_fondale: 'Sabbia argentea e acqua cristallina', servizi: 'Lidi completi, ristoranti, centro vicino', descrizione: 'Mezzaluna celebre per i faraglioni delle Due Sorelle.' }
    ],
    collegamenti: {
      VCE: [1, 165, 'Volo diretto su Brindisi 1h30 + 70 min auto'],
      MXP: [1, 175, 'Volo diretto su Brindisi 1h40 + 70 min auto'],
      BLQ: [1, 160, 'Volo diretto su Brindisi 1h25 + 70 min auto'],
      FCO: [1, 145, 'Volo diretto su Brindisi 1h10 + 70 min auto'],
      VRN: [1, 170, 'Volo diretto su Brindisi 1h35 + 70 min auto'],
      NAP: [0, 240, 'Auto/treno circa 4h verso Otranto']
    }
  },
  {
    slug: 'creta-chania',
    nome: 'Chania (Creta)',
    paese: 'Grecia',
    regione: 'Creta occidentale',
    descrizione: 'Città veneziana piena di atmosfera combinata a tre delle lagune più famose d’Europa (Balos, Elafonissi, Falassarna), con stagione lunghissima e costi onesti.',
    aeroporto_locale: 'CHQ - Chania',
    stagione_migliore: 'Maggio – Ottobre',
    budget_medio_giorno: 88,
    tag_ideale: 'Coppie e esploratori',
    accent_color: '#0369A1',
    punteggi: { mare: 9.2, sabbia: 9.3, affollamento: 6.7, servizi: 8.2, comodita: 7.7, accessibilita: 8.3 },
    spiagge: [
      { nome: 'Elafonissi', tipo_fondale: 'Sabbia rosata e laguna bassissima', servizi: 'Lidi, docce, parcheggi, bar', descrizione: 'Laguna tropicale unica per sfumature rosa e acqua calda.' },
      { nome: 'Laguna di Balos', tipo_fondale: 'Sabbia bianca e acque turchesi basse', servizi: 'Escursioni in barca da Kissamos, piccolo chiosco', descrizione: 'Lingua di sabbia spettacolare tra due promontori, tra le più fotografate al mondo.' },
      { nome: 'Falassarna', tipo_fondale: 'Sabbia dorata e mare aperto', servizi: 'Lidi comodi, taverne, sport acquatici', descrizione: 'Ampia baia occidentale perfetta per tramonti e spazio abbondante.' },
      { nome: 'Seitan Limania', tipo_fondale: 'Sabbia e ciottoli in gola rocciosa', servizi: 'Nessuno (sentiero ripido)', descrizione: 'Piccolo canyon marino vicino all’aeroporto dall’acqua blu elettrico.' }
    ],
    collegamenti: {
      VCE: [1, 175, 'Volo diretto su Chania 2h25 + 20 min taxi'],
      MXP: [1, 185, 'Volo diretto su Chania 2h35 + 20 min taxi'],
      BLQ: [1, 170, 'Volo diretto estivo su Chania 2h20 + 20 min taxi'],
      FCO: [1, 155, 'Volo diretto su Chania 2h05 + 20 min taxi'],
      VRN: [1, 180, 'Volo diretto estivo su Chania + 20 min taxi'],
      NAP: [1, 150, 'Volo diretto stagionale su Chania 2h00 + 20 min taxi']
    }
  },
  {
    slug: 'formentera',
    nome: 'Formentera',
    paese: 'Spagna',
    regione: 'Isole Baleari',
    descrizione: 'La più piccola e caraibica delle Baleari: acque trasparenti color turchese, dune bianche protette e ritmi lenti da esplorare in scooter o bici.',
    aeroporto_locale: 'IBZ - Ibiza + traghetto 30 min',
    stagione_migliore: 'Giugno – Settembre',
    budget_medio_giorno: 155,
    tag_ideale: 'Coppie e amanti del mare caraibico',
    accent_color: '#0891B2',
    punteggi: { mare: 9.7, sabbia: 9.6, affollamento: 5.8, servizi: 8.1, comodita: 7.9, accessibilita: 7.6 },
    spiagge: [
      { nome: 'Ses Illetes', tipo_fondale: 'Sabbia bianca finissima e fondale bassissimo', servizi: 'Ristoranti, parcheggio a pagamento, noleggio lettini', descrizione: 'Lingua di sabbia iconica nel Parco Naturale di Ses Salines, spesso tra le migliori spiagge al mondo.' },
      { nome: 'Cala Saona', tipo_fondale: 'Sabbia chiara e scogliere rosse ai lati', servizi: 'Chiringuitos, lettini, kayak', descrizione: 'Baia raccolta orientata a ovest, celebre per i tramonti e l’acqua calmissima.' },
      { nome: 'Playa de Migjorn', tipo_fondale: 'Sabbia dorata alternata a piccole rocce', servizi: 'Chiringuitos storici, passerelle in legno', descrizione: 'Oltre 5 km di litorale sul versante sud con spazio abbondante e calette tranquille.' },
      { nome: 'Es Pujols', tipo_fondale: 'Sabbia bianca e isolotti davanti a riva', servizi: 'Passeggiata serale, lidi, ristoranti, noleggio barche', descrizione: 'Spiaggia cittadina vivace ma dall’acqua cristallina, comodissima a piedi.' },
      { nome: 'Caló des Mort', tipo_fondale: 'Sabbia e lastroni di roccia piatta', servizi: 'Nessuno (piccola cala naturale)', descrizione: 'Insenatura minuscola e scenografica all’estremità di Migjorn, acqua color smeraldo.' }
    ],
    collegamenti: {
      VCE: [1, 195, 'Volo diretto su Ibiza 2h00 + 30 min traghetto'],
      MXP: [1, 185, 'Volo diretto su Ibiza 1h50 + 30 min traghetto'],
      BLQ: [1, 190, 'Volo diretto su Ibiza 1h55 + 30 min traghetto'],
      FCO: [1, 180, 'Volo diretto su Ibiza 1h45 + 30 min traghetto'],
      VRN: [1, 195, 'Volo diretto su Ibiza 2h00 + 30 min traghetto'],
      NAP: [1, 190, 'Volo diretto su Ibiza 1h55 + 30 min traghetto']
    }
  },
  {
    slug: 'maiorca',
    nome: 'Maiorca',
    paese: 'Spagna',
    regione: 'Isole Baleari',
    descrizione: 'Isola versatile che unisce calette turchesi incastrate nella roccia a est e lunghe spiagge di sabbia bianca a nord e sud, con ottimi collegamenti aerei.',
    aeroporto_locale: 'PMI - Palma di Maiorca',
    stagione_migliore: 'Maggio – Ottobre',
    budget_medio_giorno: 115,
    tag_ideale: 'Famiglie, coppie e gruppi di amici',
    accent_color: '#0284C7',
    punteggi: { mare: 9.0, sabbia: 9.1, affollamento: 6.1, servizi: 8.9, comodita: 8.8, accessibilita: 9.2 },
    spiagge: [
      { nome: 'Caló des Moro', tipo_fondale: 'Sabbia bianca in stretta cala rocciosa', servizi: 'Nessuno (accesso con sentiero)', descrizione: 'Cala spettacolare dall’acqua trasparente a sud-est, consigliata al mattino presto.' },
      { nome: 'Es Trenc', tipo_fondale: 'Sabbia chiara e acqua bassa per decine di metri', servizi: 'Parcheggi, bar, lettini, area naturale', descrizione: 'Due chilometri di spiaggia caraibica circondata da dune e saline.' },
      { nome: 'Playa de Muro', tipo_fondale: 'Sabbia fine e fondale dolce', servizi: 'Lidi completi, passerelle, sport acquatici', descrizione: 'Ampio litorale nella baia di Alcudia con pinete alle spalle, ideale per famiglie.' },
      { nome: 'Cala Varques', tipo_fondale: 'Sabbia bianca e grotte marine', servizi: 'Nessuno (raggiungibile a piedi o in barca)', descrizione: 'Baia selvaggia sulla costa orientale, amata da chi cerca natura e snorkeling.' },
      { nome: 'Sa Calobra (Torrent de Pareis)', tipo_fondale: 'Ciottoli levigati tra alte pareti calcaree', servizi: 'Ristoranti al porticciolo, barche da Sóller', descrizione: 'Foce di un canyon spettacolare nella Serra de Tramuntana, scenario unico.' }
    ],
    collegamenti: {
      VCE: [1, 145, 'Volo diretto su Palma 1h50 + 35 min auto'],
      MXP: [1, 135, 'Volo diretto frequente su Palma 1h40 + 35 min auto'],
      BLQ: [1, 140, 'Volo diretto su Palma 1h45 + 35 min auto'],
      FCO: [1, 130, 'Volo diretto su Palma 1h35 + 35 min auto'],
      VRN: [1, 145, 'Volo diretto su Palma 1h50 + 35 min auto'],
      NAP: [1, 150, 'Volo diretto estivo su Palma 1h55 + 35 min auto']
    }
  },
  {
    slug: 'milos',
    nome: 'Milos',
    paese: 'Grecia',
    regione: 'Cicladi',
    descrizione: 'Isola vulcanica delle Cicladi con oltre 70 spiagge diverse per colore e roccia: dalle scogliere lunari bianche di Sarakiniko alle grotte di Kleftiko.',
    aeroporto_locale: 'MLO - Milos (o traghetto da Atene/Santorini)',
    stagione_migliore: 'Giugno – Settembre',
    budget_medio_giorno: 110,
    tag_ideale: 'Coppie e fotografi di mare',
    accent_color: '#0369A1',
    punteggi: { mare: 9.5, sabbia: 8.6, affollamento: 7.7, servizi: 7.2, comodita: 7.4, accessibilita: 6.5 },
    spiagge: [
      { nome: 'Sarakiniko', tipo_fondale: 'Roccia vulcanica bianca levigata e acqua profonda', servizi: 'Piccolo camioncino bar in estate', descrizione: 'Paesaggio lunare abbagliante modellato dal vento e dal mare, unico nel Mediterraneo.' },
      { nome: 'Kleftiko', tipo_fondale: 'Grotte marine, archi bianchi e ciottoli sommersi', servizi: 'Solo escursioni in barca da Adamas', descrizione: 'Antico covo dei pirati con faraglioni bianchi e acqua turchese perfetta per nuotare.' },
      { nome: 'Firiplaka', tipo_fondale: 'Sabbia chiara sotto falesie rosse e ocra', servizi: 'Beach bar, lettini, parcheggio', descrizione: 'Una delle spiagge sabbiose più scenografiche della costa sud.' },
      { nome: 'Tsigrado', tipo_fondale: 'Sabbia bianca fine in piccola insenatura', servizi: 'Nessuno (discesa con scala nella roccia)', descrizione: 'Piccola cala riparata dall’acqua limpidissima, per viaggiatori agili.' },
      { nome: 'Papafragas', tipo_fondale: 'Fiordo stretto tra pareti rocciose e sabbia', servizi: 'Parcheggio vicino al sito archeologico', descrizione: 'Piscina naturale scavata nella roccia a nord-est, suggestiva e raccolta.' }
    ],
    collegamenti: {
      VCE: [0, 310, 'Volo su Atene + volo interno o aliscafo 3h'],
      MXP: [0, 300, 'Volo su Atene/Santorini + aliscafo veloce'],
      BLQ: [0, 315, 'Volo su Atene + aliscafo veloce dal Pireo'],
      FCO: [0, 280, 'Volo diretto su Atene + volo interno 40 min'],
      VRN: [0, 330, 'Volo con scalo su Atene + traghetto'],
      NAP: [0, 290, 'Volo su Atene/Santorini + aliscafo']
    }
  },
  {
    slug: 'naxos',
    nome: 'Naxos',
    paese: 'Grecia',
    regione: 'Cicladi',
    descrizione: 'La più verde e grande delle Cicladi: chilometri di spiagge di sabbia dorata e acqua trasparente sulla costa ovest, villaggi montani e ottima cucina locale.',
    aeroporto_locale: 'JNX - Naxos (o traghetto da Mykonos/Atene)',
    stagione_migliore: 'Giugno – Settembre',
    budget_medio_giorno: 92,
    tag_ideale: 'Famiglie, coppie e kitesurf',
    accent_color: '#1D4ED8',
    punteggi: { mare: 9.1, sabbia: 9.4, affollamento: 7.8, servizi: 8.3, comodita: 8.2, accessibilita: 7.0 },
    spiagge: [
      { nome: 'Plaka Beach', tipo_fondale: 'Sabbia dorata finissima e dune', servizi: 'Lidi, taverne, bus frequenti', descrizione: 'Quattro chilometri di spiaggia libera e attrezzata dall’acqua cristallina.' },
      { nome: 'Agios Prokopios', tipo_fondale: 'Sabbia granulosa chiara e acqua turchese', servizi: 'Ristoranti, lettini, centri diving', descrizione: 'Baia riparata dai venti, tra le più apprezzate delle Cicladi per famiglie.' },
      { nome: 'Agia Anna', tipo_fondale: 'Sabbia fine e piccolo porto con cedri', servizi: 'Taverne sul mare, docce, bus', descrizione: 'Atmosfera rilassata con acqua calma e tramonti su Paros.' },
      { nome: 'Mikri Vigla', tipo_fondale: 'Sabbia bianca e baia divisa da promontorio', servizi: 'Scuole kite/windsurf a nord, zona calma a sud', descrizione: 'Doppia baia celebre: sportiva sul lato nord, riparata e trasparente a sud.' },
      { nome: 'Alyko (Hawaii Beach)', tipo_fondale: 'Sabbia dorata sotto bosco di cedri', servizi: 'Nessuno (spiaggia naturale protetta)', descrizione: 'Calette appartate circondate da ginepri marini e falesie sabbiose.' }
    ],
    collegamenti: {
      VCE: [0, 290, 'Volo su Mykonos/Atene + 45 min traghetto veloce'],
      MXP: [0, 280, 'Volo su Mykonos/Santorini + traghetto veloce'],
      BLQ: [0, 295, 'Volo su Mykonos/Atene + traghetto veloce'],
      FCO: [0, 265, 'Volo diretto su Mykonos/Atene + traghetto'],
      VRN: [0, 310, 'Volo su Atene + volo interno o traghetto'],
      NAP: [0, 275, 'Volo estivo su Mykonos + 45 min traghetto']
    }
  },
  {
    slug: 'rodi',
    nome: 'Rodi',
    paese: 'Grecia',
    regione: 'Dodecaneso',
    descrizione: 'Grande isola del sole nel Dodecaneso, con città medievale UNESCO, baie smeraldo riparate a est e venti ideali per surfisti a sud.',
    aeroporto_locale: 'RHO - Rodi Diagoras',
    stagione_migliore: 'Maggio – Ottobre',
    budget_medio_giorno: 88,
    tag_ideale: 'Coppie, famiglie e amanti della storia',
    accent_color: '#0F766E',
    punteggi: { mare: 8.8, sabbia: 8.4, affollamento: 6.9, servizi: 8.8, comodita: 8.5, accessibilita: 8.8 },
    spiagge: [
      { nome: 'Baia di Anthony Quinn', tipo_fondale: 'Ciottoli e rocce piatte in acqua smeraldo', servizi: 'Lettini su terrazze, bar, snorkeling', descrizione: 'Piccola baia circondata da pini e scogli verdi, tra le più iconiche di Rodi.' },
      { nome: 'St. Paul’s Bay (Lindos)', tipo_fondale: 'Sabbia e ghiaia fine sotto l’Acropoli', servizi: 'Lidi, ristoranti, noleggio barche', descrizione: 'Insenatura quasi chiusa a forma di cuore con vista spettacolare su Lindos.' },
      { nome: 'Tsambika', tipo_fondale: 'Sabbia dorata e fondale bassissimo', servizi: 'Ampio parcheggio, taverne, sport acquatici', descrizione: 'Ampia baia sabbiosa ai piedi del monastero, molto comoda per bambini.' },
      { nome: 'Prasonisi', tipo_fondale: 'Lingua di sabbia tra due mari', servizi: 'Scuole windsurf e kitesurf, taverne', descrizione: 'Estremità sud dell’isola dove Egeo e Mediterraneo si incontrano.' },
      { nome: 'Kallithea Springs', tipo_fondale: 'Piattaforme rocciose e fondale limpido', servizi: 'Beach club storico, lettini, bar', descrizione: 'Storico complesso termale sul mare ideale per nuotare tra pesci e archi in pietra.' }
    ],
    collegamenti: {
      VCE: [1, 185, 'Volo diretto estivo 2h35 + 25 min auto'],
      MXP: [1, 195, 'Volo diretto 2h45 + 25 min auto'],
      BLQ: [1, 180, 'Volo diretto estivo 2h30 + 25 min auto'],
      FCO: [1, 165, 'Volo diretto 2h15 + 25 min auto'],
      VRN: [1, 190, 'Volo diretto stagionale + 25 min auto'],
      NAP: [1, 155, 'Volo diretto estivo 2h05 + 25 min auto']
    }
  },
  {
    slug: 'corfu',
    nome: 'Corfù',
    paese: 'Grecia',
    regione: 'Isole Ionie',
    descrizione: 'Isola verde e collinare con forte impronta veneziana, calette a doppio affaccio a nord-ovest e collegamenti diretti molto frequenti dall’Italia.',
    aeroporto_locale: 'CFU - Corfù Ioannis Kapodistrias',
    stagione_migliore: 'Giugno – Settembre',
    budget_medio_giorno: 90,
    tag_ideale: 'Coppie e famiglie',
    accent_color: '#15803D',
    punteggi: { mare: 8.7, sabbia: 8.1, affollamento: 6.7, servizi: 8.5, comodita: 8.2, accessibilita: 9.0 },
    spiagge: [
      { nome: 'Porto Timoni', tipo_fondale: 'Doppia baia di ciottoli bianchi e acqua blu', servizi: 'Nessuno (sentiero 20 min da Afionas)', descrizione: 'Istmo verde che separa due calette gemelle con vista panoramica unica.' },
      { nome: 'Paleokastritsa (Agios Spiridon)', tipo_fondale: 'Sabbia e ciottoli in baia verde', servizi: 'Lidi, taxi-boat per grotte, taverne', descrizione: 'Celebre baia tra promontori boscosi e grotte marine visitabili in barca.' },
      { nome: 'Canal d’Amour (Sidari)', tipo_fondale: 'Sabbia fine tra formazioni di arenaria', servizi: 'Bar, ristoranti, parcheggio vicino', descrizione: 'Canale naturale scavato nella roccia gialla con acque calme e basse.' },
      { nome: 'Glyfada', tipo_fondale: 'Sabbia dorata morbida e fondale graduale', servizi: 'Lidi attrezzati, bar, parcheggio', descrizione: 'Ampia spiaggia sulla costa ovest molto comoda e ben servita.' },
      { nome: 'Issos Beach', tipo_fondale: 'Sabbia fine e grandi dune naturali', servizi: 'Parcheggio, scuole surf, piccolo chiosco', descrizione: 'Spiaggia spaziosa accanto al lago Korission, ottima per evitare la folla.' }
    ],
    collegamenti: {
      VCE: [1, 125, 'Volo diretto 1h40 + 25 min auto'],
      MXP: [1, 135, 'Volo diretto frequente 1h50 + 25 min auto'],
      BLQ: [1, 120, 'Volo diretto 1h35 + 25 min auto'],
      FCO: [1, 110, 'Volo diretto 1h25 + 25 min auto'],
      VRN: [1, 130, 'Volo diretto estivo 1h45 + 25 min auto'],
      NAP: [1, 100, 'Volo diretto 1h15 + 25 min auto']
    }
  },
  {
    slug: 'costa-smeralda-maddalena',
    nome: 'Costa Smeralda & Maddalena',
    paese: 'Italia',
    regione: 'Sardegna nord-orientale',
    descrizione: 'Graniti scolpiti dal vento, macchia mediterranea e calette dall’acqua verde-turchese tra Arzachena e l’Arcipelago della Maddalena.',
    aeroporto_locale: 'OLB - Olbia Costa Smeralda',
    stagione_migliore: 'Giugno – Settembre',
    budget_medio_giorno: 165,
    tag_ideale: 'Coppie e amanti della barca',
    accent_color: '#0D9488',
    punteggi: { mare: 9.6, sabbia: 9.2, affollamento: 5.7, servizi: 8.6, comodita: 8.3, accessibilita: 9.1 },
    spiagge: [
      { nome: 'Cala Coticcio (Tahiti)', tipo_fondale: 'Sabbia bianchissima e graniti rosa', servizi: 'Accesso contingentato con guida/barca', descrizione: 'Piscina naturale a Caprera celebre per trasparenza e rocce rosate.' },
      { nome: 'Spiaggia del Cavaliere (Budelli)', tipo_fondale: 'Sabbia chiara nelle piscine naturali di Budelli', servizi: 'Solo escursioni autorizzate in barca', descrizione: 'Acque bassissime e turchesi tra Budelli, Razzoli e Santa Maria.' },
      { nome: 'Spiaggia del Principe', tipo_fondale: 'Sabbia bianca fine e fondale basso', servizi: 'Parcheggio a pagamento, sentiero 10 min', descrizione: 'Mezzaluna iconica della Costa Smeralda divisa da uno sperone granitico.' },
      { nome: 'Capriccioli', tipo_fondale: 'Sabbia chiarissima e acque riparate', servizi: 'Lidi, parcheggio, noleggio gommoni', descrizione: 'Quattro piccole calette separate da massi di granito, ottime con bambini.' },
      { nome: 'Liscia Ruja', tipo_fondale: 'Sabbia dorata ampia e acqua smeraldo', servizi: 'Lidi, bar, ampio spazio libero', descrizione: 'La spiaggia più estesa della Costa Smeralda, con vista su Tavolara.' }
    ],
    collegamenti: {
      VCE: [1, 125, 'Volo diretto su Olbia 1h20 + 35 min auto'],
      MXP: [1, 115, 'Volo diretto frequente su Olbia 1h10 + 35 min auto'],
      BLQ: [1, 115, 'Volo diretto su Olbia 1h10 + 35 min auto'],
      FCO: [1, 100, 'Volo diretto su Olbia 55 min + 35 min auto'],
      VRN: [1, 120, 'Volo diretto su Olbia 1h15 + 35 min auto'],
      NAP: [1, 110, 'Volo diretto su Olbia 1h05 + 35 min auto']
    }
  },
  {
    slug: 'tropea-capo-vaticano',
    nome: 'Tropea & Capo Vaticano',
    paese: 'Italia',
    regione: 'Calabria (Costa degli Dei)',
    descrizione: 'Promontori granitici a picco sul Tirreno, sabbia chiara, acqua limpidissima e centro storico arroccato sul mare con costi contenuti.',
    aeroporto_locale: 'SUF - Lamezia Terme',
    stagione_migliore: 'Giugno – Settembre',
    budget_medio_giorno: 85,
    tag_ideale: 'Coppie e famiglie',
    accent_color: '#E06D3B',
    punteggi: { mare: 9.0, sabbia: 8.7, affollamento: 6.4, servizi: 8.4, comodita: 8.3, accessibilita: 8.5 },
    spiagge: [
      { nome: 'Spiaggia della Rotonda (Tropea)', tipo_fondale: 'Sabbia bianca e acqua trasparente', servizi: 'Lidi, ristoranti, accesso dal centro', descrizione: 'Cartolina di Tropea ai piedi della rupe e del Santuario di Santa Maria dell’Isola.' },
      { nome: 'Spiaggia di Michelino (Parghelia)', tipo_fondale: 'Sabbia chiara e scogli granitici', servizi: 'Nessuno (scalinata panoramica di 200 gradini)', descrizione: 'Baia appartata dall’acqua color acquamarina a pochi minuti da Tropea.' },
      { nome: 'Grotticelle (Capo Vaticano)', tipo_fondale: 'Sabbia bianca e fondale ricco di pesci', servizi: 'Lidi, noleggio pedalò e barche, parcheggio', descrizione: 'Tre calette contigue riparate dal promontorio, perfette per snorkeling.' },
      { nome: 'Paradiso del Sub (Zambrone)', tipo_fondale: 'Calette di sabbia chiara tra scogli', servizi: 'Nessuno (sentiero dalla stazione)', descrizione: 'Insenature naturali cristalline raggiungibili con una breve passeggiata.' },
      { nome: 'Baia di Riaci', tipo_fondale: 'Sabbia dorata e faraglione balneabile', servizi: 'Lidi, ristorante, diving', descrizione: 'Ampia baia con grotte e scogli accessibili a nuoto.' }
    ],
    collegamenti: {
      VCE: [1, 160, 'Volo diretto su Lamezia 1h40 + 55 min auto/treno'],
      MXP: [1, 155, 'Volo diretto su Lamezia 1h35 + 55 min auto/treno'],
      BLQ: [1, 150, 'Volo diretto su Lamezia 1h30 + 55 min auto/treno'],
      FCO: [1, 125, 'Volo diretto su Lamezia 1h05 + 55 min auto'],
      VRN: [1, 160, 'Volo diretto su Lamezia 1h40 + 55 min auto'],
      NAP: [0, 210, 'Treno diretto Alta Velocità ~2h45 + 30 min locale']
    }
  },
  {
    slug: 'corsica-sud',
    nome: 'Corsica Sud (Porto-Vecchio & Bonifacio)',
    paese: 'Francia',
    regione: 'Corsica meridionale',
    descrizione: 'Pinete marittime, baie di sabbia bianca finissima e falesie calcaree bianche affacciate sulle Bocche di Bonifacio.',
    aeroporto_locale: 'FSC - Figari (o traghetto da Sardegna/Livorno)',
    stagione_migliore: 'Giugno – Settembre',
    budget_medio_giorno: 140,
    tag_ideale: 'Famiglie e coppie',
    accent_color: '#0E7490',
    punteggi: { mare: 9.4, sabbia: 9.3, affollamento: 6.5, servizi: 8.1, comodita: 8.0, accessibilita: 7.5 },
    spiagge: [
      { nome: 'Palombaggia', tipo_fondale: 'Sabbia bianca, pini marittimi e rocce rosse', servizi: 'Parcheggi, ristoranti sulla spiaggia, lettini', descrizione: 'La spiaggia simbolo della Corsica, con acqua limpida e fondale basso.' },
      { nome: 'Santa Giulia', tipo_fondale: 'Sabbia fine in laguna riparata', servizi: 'Pontile, sport acquatici, bar', descrizione: 'Baia a ferro di cavallo con acqua calda e calma ideale per bambini.' },
      { nome: 'Rondinara', tipo_fondale: 'Sabbia chiara in baia quasi circolare', servizi: 'Parcheggio, ristorante, noleggio kayak', descrizione: 'Conchiglia naturale protetta dai venti tra Porto-Vecchio e Bonifacio.' },
      { nome: 'Roccapina', tipo_fondale: 'Sabbia dorata e acqua turchese', servizi: 'Campeggio vicino, nessuno in spiaggia', descrizione: 'Baia selvaggia dominata dalla roccia a forma di leone.' },
      { nome: 'Petit Sperone', tipo_fondale: 'Sabbia bianca finissima tra macchia e rocce', servizi: 'Nessuno (sentiero da Piantarella)', descrizione: 'Piccola cala caraibica a sud di Bonifacio con vista sull’isola di Lavezzi.' }
    ],
    collegamenti: {
      VCE: [0, 260, 'Volo con scalo su Figari o traghetto da Livorno/Olbia'],
      MXP: [1, 145, 'Volo estivo su Figari/Olbia + auto'],
      BLQ: [0, 250, 'Traghetto da Livorno/Savona o volo su Olbia + traghetto'],
      FCO: [1, 130, 'Volo estivo su Figari o Olbia + traghetto'],
      VRN: [0, 270, 'Traghetto da Livorno o volo su Olbia + traghetto'],
      NAP: [0, 280, 'Volo su Olbia + traghetto da Santa Teresa Gallura']
    }
  },
  {
    slug: 'malta-gozo',
    nome: 'Malta & Gozo',
    paese: 'Malta',
    regione: 'Arcipelago Maltese',
    descrizione: 'Storia millenaria, lagune trasparenti a Comino e baie sabbiose a nord-ovest, raggiungibile con voli diretti economici tutto l’anno.',
    aeroporto_locale: 'MLA - Malta Luqa',
    stagione_migliore: 'Maggio – Ottobre',
    budget_medio_giorno: 90,
    tag_ideale: 'Gruppi di amici, coppie e weekend lunghi',
    accent_color: '#B45309',
    punteggi: { mare: 8.6, sabbia: 7.4, affollamento: 6.2, servizi: 8.7, comodita: 8.8, accessibilita: 9.4 },
    spiagge: [
      { nome: 'Blue Lagoon (Comino)', tipo_fondale: 'Sabbia bianca e rocce in laguna turchese', servizi: 'Chioschi, barche navetta da Malta e Gozo', descrizione: 'Laguna abbagliante tra Comino e Cominotto, spettacolare fuori dalle ore centrali.' },
      { nome: 'Ramla Bay (Gozo)', tipo_fondale: 'Sabbia rosso-arancio e fondale dolce', servizi: 'Bar, ombrelloni, parcheggio', descrizione: 'La spiaggia sabbiosa più grande di Gozo, dal caratteristico colore caldo.' },
      { nome: 'Golden Bay', tipo_fondale: 'Sabbia dorata e baia ampia', servizi: 'Lidi, ristoranti, bus diretti, sport acquatici', descrizione: 'Comoda spiaggia sabbiosa a nord-ovest di Malta, ottima al tramonto.' },
      { nome: 'Ghajn Tuffieha (Riviera Bay)', tipo_fondale: 'Sabbia rossa sotto scogliere verdi', servizi: 'Bar, lettini, scalinata panoramica', descrizione: 'Più raccolta e suggestiva della vicina Golden Bay.' },
      { nome: 'St. Peter’s Pool', tipo_fondale: 'Roccia calcarea piatta e acqua subito profonda', servizi: 'Parcheggio sterrato, nessun lido', descrizione: 'Piscina naturale a sud vicino Marsaxlokk, famosa per tuffi e snorkeling.' }
    ],
    collegamenti: {
      VCE: [1, 145, 'Volo diretto tutto l’anno 1h55 + 25 min taxi'],
      MXP: [1, 145, 'Volo diretto frequente 1h55 + 25 min taxi'],
      BLQ: [1, 135, 'Volo diretto 1h45 + 25 min taxi'],
      FCO: [1, 115, 'Volo diretto frequente 1h25 + 25 min taxi'],
      VRN: [1, 140, 'Volo diretto stagionale 1h50 + 25 min taxi'],
      NAP: [1, 110, 'Volo diretto 1h20 + 25 min taxi']
    }
  }
];

export function seedDatabase(db) {
  const insertCriterio = db.prepare(
    'INSERT OR IGNORE INTO criteri (codice, nome, descrizione, peso) VALUES (?, ?, ?, ?)'
  );
  for (const c of CRITERI) {
    insertCriterio.run(c.codice, c.nome, c.descrizione, c.peso);
  }
  const criterioIds = {};
  for (const row of db.prepare('SELECT id, codice FROM criteri').all()) {
    criterioIds[row.codice] = row.id;
  }

  const findDestBySlug = db.prepare('SELECT id FROM destinazioni WHERE slug = ?');
  const insertDest = db.prepare(`
    INSERT INTO destinazioni
      (slug, nome, paese, regione, descrizione, aeroporto_locale, stagione_migliore, budget_medio_giorno, tag_ideale, accent_color)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const findSpiaggia = db.prepare('SELECT id FROM spiagge WHERE destinazione_id = ? AND nome = ?');
  const insertSpiaggia = db.prepare(`
    INSERT INTO spiagge (destinazione_id, nome, tipo_fondale, servizi, descrizione)
    VALUES (?, ?, ?, ?, ?)
  `);
  const insertPunteggio = db.prepare(`
    INSERT OR IGNORE INTO punteggi (destinazione_id, criterio_id, valore, fonte, data_revisione)
    VALUES (?, ?, ?, ?, ?)
  `);
  const insertCollegamento = db.prepare(`
    INSERT OR IGNORE INTO collegamenti_aeroporti
      (destinazione_id, aeroporto_partenza, nome_aeroporto, volo_diretto, tempo_totale_min, note)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  const revisionDate = '2026-12-01';
  const fonte = 'Redazione BeachMatch (dati turistici, portali qualità acque e orari aerei)';

  let nuoveDestinazioni = 0;
  let nuoveSpiagge = 0;

  db.exec('BEGIN');
  try {
    for (const d of DESTINAZIONI) {
      let existing = findDestBySlug.get(d.slug);
      let destId;
      if (!existing) {
        const res = insertDest.run(
          d.slug,
          d.nome,
          d.paese,
          d.regione,
          d.descrizione,
          d.aeroporto_locale,
          d.stagione_migliore,
          d.budget_medio_giorno,
          d.tag_ideale,
          d.accent_color
        );
        destId = Number(res.lastInsertRowid);
        nuoveDestinazioni += 1;
      } else {
        destId = existing.id;
      }

      for (const s of d.spiagge) {
        if (!findSpiaggia.get(destId, s.nome)) {
          insertSpiaggia.run(destId, s.nome, s.tipo_fondale, s.servizi, s.descrizione);
          nuoveSpiagge += 1;
        }
      }

      for (const [codice, valore] of Object.entries(d.punteggi)) {
        insertPunteggio.run(destId, criterioIds[codice], valore, fonte, revisionDate);
      }

      for (const ap of AEROPORTI_PARTENZA) {
        const [diretto, tempo, note] = d.collegamenti[ap.codice];
        insertCollegamento.run(destId, ap.codice, ap.nome, diretto, tempo, note);
      }
    }
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }

  const totalDest = db.prepare('SELECT COUNT(*) AS count FROM destinazioni').get().count;
  const totalSpiagge = db.prepare('SELECT COUNT(*) AS count FROM spiagge').get().count;

  return {
    seeded: nuoveDestinazioni > 0 || nuoveSpiagge > 0,
    nuoveDestinazioni,
    nuoveSpiagge,
    destinazioni: totalDest,
    spiagge: totalSpiagge
  };
}

const isDirectRun = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isDirectRun) {
  const db = getDb();
  const result = seedDatabase(db);
  console.log('Seed completato:', result);
  closeDb();
}
